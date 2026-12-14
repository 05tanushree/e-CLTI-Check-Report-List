from utils.security import hash_password, verify_password
from sqlalchemy import func, text
from sqlalchemy.orm import Session, joinedload
from app import models,crud,schemas   
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import Base, engine, get_db
from app.schemas import (
    UserCreate,
    UserResponse,
    UserUpdate,
    EquipmentCreate,
    EquipmentUpdate,
    EquipmentResponse,
    DepartmentResponse,
    EquipmentLookupResponse,
    PlantCreate,
    PlantUpdate,
    PlantResponse,

    CheckpointCreate,
    CheckpointUpdate,
    CheckpointResponse
)
from pathlib import Path
from datetime import date, datetime
import shutil
Base.metadata.create_all(bind=engine)
UPLOAD_DIR = Path("uploads/checkpoint")

UPLOAD_DIR.mkdir(
    parents=True,
    exist_ok=True
)

app = FastAPI(
    title="e-CLTI API",
    version="1.0.0"
)

app.mount(

    "/uploads",

    StaticFiles(directory="uploads"),

    name="uploads"

)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex="https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

models.Base.metadata.create_all(bind=engine)

@app.get("/")
def home():
    return {"message": "Welcome to e-CLTI API"}


@app.get("/test-db")
def test_db():
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT 1"))
            return {
                "message": "Database Connected Successfully!",
                "result": result.scalar()
            }
    except Exception as e:
        return {
            "error": str(e)
        }


@app.post("/login", response_model=schemas.LoginResponse)
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == payload.username).first()
    if not user:
        user = db.query(models.User).filter(models.User.employee_id == payload.username).first()
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username/employee ID or password")
    
    try:
        is_verified = verify_password(payload.password, user.password)
    except Exception:
        is_verified = False
        
    if not is_verified:
        # Fallback for plain text passwords in legacy databases (like '123456' for Tanushree Nair)
        if user.password == payload.password:
            return user
        raise HTTPException(status_code=401, detail="Invalid username/employee ID or password")
    
    return user


@app.post("/users", response_model=UserResponse)
def create_user(
    user: UserCreate,
    db: Session = Depends(get_db)):

    
    new_user = models.User(

        employee_id=user.employee_id,

        user_type=user.user_type,

        username=user.username,

        mobile=user.mobile,

        email=user.email,

        role=user.role,

        department=user.department,

        company=user.company,

        password=hash_password(user.password)

    )

    db.add(new_user)

    db.commit()

    db.refresh(new_user)

    return new_user

@app.get("/users")
def read_users(db: Session = Depends(get_db)):
    return crud.get_users(db)

@app.put("/users/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    user: UserUpdate,
    db: Session = Depends(get_db)
):
    updated_user = crud.update_user(db, user_id, user)

    if updated_user is None:
        raise HTTPException(status_code=404, detail="User not found")

    return updated_user

@app.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db)
):
    deleted_user = crud.delete_user(db, user_id)

    if deleted_user is None:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "message": "User deleted successfully"
    }


@app.post("/plants", response_model=PlantResponse)
def create_plant(
    plant: PlantCreate,
    db: Session = Depends(get_db)
):
    return crud.create_plant(db, plant)

@app.get("/plants", response_model=list[PlantResponse])
def get_plants(
    db: Session = Depends(get_db)
):
    return crud.get_plants(db)

@app.put("/plants/{plant_id}", response_model=PlantResponse)
def update_plant(
    plant_id: int,
    plant: PlantUpdate,
    db: Session = Depends(get_db)
):

    updated = crud.update_plant(
        db,
        plant_id,
        plant
    )

    if updated is None:
        raise HTTPException(
            status_code=404,
            detail="Plant not found"
        )

    return updated

@app.delete("/plants/{plant_id}")
def delete_plant(
    plant_id: int,
    db: Session = Depends(get_db)
):

    deleted = crud.delete_plant(
        db,
        plant_id
    )

    if deleted is None:
        raise HTTPException(
            status_code=404,
            detail="Plant not found"
        )

    return {
        "message": "Plant deleted successfully"
    }

@app.post("/equipment", response_model=EquipmentResponse)
def create_equipment(
    equipment: EquipmentCreate,
    db: Session = Depends(get_db)
):

    return crud.create_equipment(db, equipment)

@app.get("/equipment", response_model=list[EquipmentResponse])
def get_equipment(
    db: Session = Depends(get_db)
):

    return crud.get_equipments(db)

@app.put("/equipment/{equipment_id}",
         response_model=EquipmentResponse)
def update_equipment(
    equipment_id: int,
    equipment: EquipmentUpdate,
    db: Session = Depends(get_db)
):

    updated = crud.update_equipment(
        db,
        equipment_id,
        equipment
    )

    if updated is None:
        raise HTTPException(
            status_code=404,
            detail="Equipment not found"
        )

    return updated

@app.delete("/equipment/{equipment_id}")
def delete_equipment(
    equipment_id: int,
    db: Session = Depends(get_db)
):

    deleted = crud.delete_equipment(
        db,
        equipment_id
    )

    if deleted is None:
        raise HTTPException(
            status_code=404,
            detail="Equipment not found"
        )

    return {
        "message": "Equipment deleted successfully"
    }

@app.get("/departments",
         response_model=list[DepartmentResponse])
def read_departments(
    db: Session = Depends(get_db)
):

    return crud.get_departments(db)

@app.get("/equipment-options",
         response_model=list[EquipmentLookupResponse])
def read_equipment_options(
    db: Session = Depends(get_db)
):

    return crud.get_equipment_lookup(db)


@app.post(
    "/checkpoint",
    response_model=CheckpointResponse
)
def create_checkpoint(
    checkpoint: CheckpointCreate,
    db: Session = Depends(get_db)
):

    return crud.create_checkpoint(db, checkpoint)

@app.get(
    "/checkpoint",
    response_model=list[CheckpointResponse]
)
def get_checkpoints(

    plant: str | None = None,

    department: str | None = None,

    equipment: str | None = None,

    sub_equipment: str | None = None,

    db: Session = Depends(get_db)

):

    if (

        plant and

        department and

        equipment and

        sub_equipment

    ):

        return crud.get_checkpoint_by_filter(

            db,

            plant,

            department,

            equipment,

            sub_equipment

        )

    return crud.get_checkpoints(db)

@app.put(
    "/checkpoint/{checkpoint_id}",
    response_model=CheckpointResponse
)
def update_checkpoint(
    checkpoint_id: int,
    checkpoint: CheckpointUpdate,
    db: Session = Depends(get_db)
):

    updated = crud.update_checkpoint(
        db,
        checkpoint_id,
        checkpoint
    )

    if updated is None:

        raise HTTPException(
            status_code=404,
            detail="Checkpoint not found"
        )

    return updated

@app.delete("/checkpoint/{checkpoint_id}")
def delete_checkpoint(
    checkpoint_id: int,
    db: Session = Depends(get_db)
):

    deleted = crud.delete_checkpoint(
        db,
        checkpoint_id
    )

    if deleted is None:

        raise HTTPException(
            status_code=404,
            detail="Checkpoint not found"
        )

    return {
        "message": "Checkpoint deleted successfully."
    } 


@app.post(

    "/checkpoint-header",

    response_model=schemas.CheckpointHeaderResponse

)

def create_checkpoint_header(

    checkpoint: schemas.CheckpointHeaderCreate,

    db: Session = Depends(get_db)

):

    return crud.create_checkpoint_header(

        db,

        checkpoint

    )

@app.get(

    "/checkpoint-header",

    response_model=list[schemas.CheckpointHeaderResponse]

)
def get_checkpoint_history(

    db: Session = Depends(get_db),
    date_from: date | None = None,
    date_to: date | None = None,
    plant: str | None = None,
    department: str | None = None,
    equipment: str | None = None,
    sub_equipment: str | None = None,
    shift: str | None = None,
    inspection_no: str | None = None,

):

    return crud.get_checkpoint_headers(
        db,
        date_from=date_from,
        date_to=date_to,
        plant=plant,
        department=department,
        equipment=equipment,
        sub_equipment=sub_equipment,
        shift=shift,
        inspection_no=inspection_no,
    )

@app.get("/checkpoint-details/{header_id}")
def get_checkpoint_detail(

    header_id:int,

    db:Session=Depends(get_db)

):

    return crud.get_checkpoint_details(
        db,
        header_id
    )
@app.get(
    "/exception-report",
    response_model=list[schemas.ExceptionReportResponse],
)
def get_exception_report(
    db: Session = Depends(get_db),
    date_from: date | None = None,
    date_to: date | None = None,
    plant: str | None = None,
    department: str | None = None,
    equipment: str | None = None,
    sub_equipment: str | None = None,
    shift: str | None = None,
):

    return crud.get_exception_report(
        db,
        date_from=date_from,
        date_to=date_to,
        plant=plant,
        department=department,
        equipment=equipment,
        sub_equipment=sub_equipment,
        shift=shift,
    )

@app.get(
    "/exception-assignment",
    response_model=list[schemas.ExceptionAssignmentResponse],
)
def get_exception_assignments(
    db: Session = Depends(get_db),
    date_from: date | None = None,
    date_to: date | None = None,
    plant: str | None = None,
    department: str | None = None,
    equipment: str | None = None,
    sub_equipment: str | None = None,
    shift: str | None = None,
):

    return crud.get_exception_assignments(
        db,
        date_from=date_from,
        date_to=date_to,
        plant=plant,
        department=department,
        equipment=equipment,
        sub_equipment=sub_equipment,
        shift=shift,
    )


@app.put("/exception-assignment/{detail_id}", response_model=schemas.ExceptionAssignmentResponse)
def update_exception_assignment(
    detail_id: int,
    payload: schemas.ExceptionAssignmentUpdate,
    db: Session = Depends(get_db),
):

    updated = crud.update_exception_assignment(db, detail_id, payload)

    if updated is None:
        raise HTTPException(status_code=404, detail="Exception assignment not found")

    return {
        "id": updated.id,
        "header_id": updated.header_id,
        "inspection_no": updated.header.inspection_no if updated.header else None,
        "inspection_date": updated.header.inspection_date if updated.header else None,
        "shift": updated.header.shift if updated.header else None,
        "plant": updated.header.plant if updated.header else None,
        "department": updated.header.department if updated.header else None,
        "equipment": updated.header.equipment if updated.header else None,
        "sub_equipment": updated.header.sub_equipment if updated.header else None,
        "checked_by": updated.header.checked_by if updated.header else None,
        "observation": updated.observation,
        "ideal_condition": updated.ideal_condition,
        "parameter_value": updated.parameter_value,
        "result": updated.result,
        "remark": updated.remark,
        "image_path": updated.image_path,
        "status": "Closed" if updated.closed else "Pending",
        "assigned_to": updated.assigned_to,
        "assigned_employee_id": updated.assigned_to_user.employee_id if getattr(updated, "assigned_to_user", None) else None,
        "assigned_operator_name": updated.assigned_to_user.username if getattr(updated, "assigned_to_user", None) else None,
        "assigned_date": updated.assigned_date,
        "assigned_by": updated.assigned_by,
        "closed": bool(updated.closed),
        "closed_date": updated.closed_date,
        "closed_by": updated.closed_by,
        "post_to_sap": bool(updated.post_to_sap),
    }


# === CHECKPOINT REPORT ===
@app.get("/checkpoint-report")
def get_checkpoint_report(
    db: Session = Depends(get_db),
    date_from: date | None = None,
    date_to: date | None = None,
    plant: str | None = None,
    department: str | None = None,
    equipment: str | None = None,
    sub_equipment: str | None = None,
    shift: str | None = None,
    inspection_no: str | None = None,
):
    return crud.get_checkpoint_report(
        db,
        date_from=date_from,
        date_to=date_to,
        plant=plant,
        department=department,
        equipment=equipment,
        sub_equipment=sub_equipment,
        shift=shift,
        inspection_no=inspection_no,
    )


@app.get("/checkpoint-report/{header_id}")
def get_checkpoint_report_details(
    header_id: int,
    db: Session = Depends(get_db),
):
    details = crud.get_checkpoint_report_details(db, header_id)
    if not details:
        raise HTTPException(status_code=404, detail="Inspection not found or has no details")
    return details


@app.delete("/checkpoint-header/{header_id}")
def delete_checkpoint_header(
    header_id: int,
    db: Session = Depends(get_db)
):

    deleted = crud.delete_checkpoint_header(db, header_id)

    if deleted is None:
        raise HTTPException(
            status_code=404,
            detail="Inspection not found"
        )

    return {
        "message": "Inspection deleted successfully"
    }

import uuid

@app.post("/upload-image")
async def upload_image(
    file: UploadFile = File(...)
):

    # Generate unique filename
    filename = f"{uuid.uuid4()}_{file.filename}"

    # Save location
    file_path = UPLOAD_DIR / filename

    with open(file_path, "wb") as buffer:

        shutil.copyfileobj(
            file.file,
            buffer
        )

    return {

        "image_path": f"uploads/checkpoint/{filename}"

    }




@app.get("/dashboard-stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    try:
        normalized_result = func.upper(func.trim(models.CheckpointDetail.result))
        fail_result = normalized_result == "FAIL"
        pass_result = normalized_result == "PASS"

        total_entry = db.query(models.CheckpointHeader).count()
        exception_report = db.query(models.CheckpointDetail).filter(fail_result).count()
        successful = db.query(models.CheckpointDetail).filter(pass_result).count()
        assigned = db.query(models.CheckpointDetail).filter(fail_result, models.CheckpointDetail.assigned_to.isnot(None)).count()
        exception_open = db.query(models.CheckpointDetail).filter(fail_result, (models.CheckpointDetail.closed == False) | (models.CheckpointDetail.closed.is_(None))).count()
        
        # SAP metrics
        exception_posted_to_sap = db.query(models.CheckpointDetail).filter(
            fail_result,
            models.CheckpointDetail.posted_to_sap == True
        ).count()
        
        pending_sap_posting = db.query(models.CheckpointDetail).filter(
            fail_result,
            (models.CheckpointDetail.posted_to_sap == False) | (models.CheckpointDetail.posted_to_sap.is_(None)),
            (models.CheckpointDetail.closed == False) | (models.CheckpointDetail.closed.is_(None))
        ).count()
        
        return {
            "total_entry": total_entry,
            "exception_report": exception_report,
            "successful": successful,
            "assigned": assigned,
            "exception_open": exception_open,
            "exception_posted_to_sap": exception_posted_to_sap,
            "pending_sap_posting": pending_sap_posting,
            "exception_closed": db.query(models.CheckpointDetail).filter(fail_result, models.CheckpointDetail.closed == True).count()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database stats error: {str(e)}")


@app.get("/dashboard-details")
def get_dashboard_details(category: str, db: Session = Depends(get_db)):
    try:
        normalized_result = func.upper(func.trim(models.CheckpointDetail.result))
        fail_result = normalized_result == "FAIL"
        pass_result = normalized_result == "PASS"

        if category == "total":
            headers = (
                db.query(models.CheckpointHeader)
                .outerjoin(models.CheckpointDetail)
                .filter(models.CheckpointDetail.id.is_(None))
                .order_by(
                    models.CheckpointHeader.inspection_date.desc(),
                    models.CheckpointHeader.id.desc(),
                )
                .all()
            )

            header_rows = [
                {
                    "id": None,
                    "header_id": header.id,
                    "inspection_no": header.inspection_no,
                    "inspection_date": header.inspection_date,
                    "shift": header.shift,
                    "plant": header.plant,
                    "department": header.department,
                    "equipment": header.equipment,
                    "sub_equipment": header.sub_equipment,
                    "checked_by": header.checked_by,
                    "observation": None,
                    "ideal_condition": None,
                    "parameter_value": None,
                    "result": None,
                    "remark": None,
                    "image_path": None,
                    "assigned_operator_name": None,
                    "status": header.status or "Completed",
                }
                for header in headers
            ]
        else:
            header_rows = []

        query = (
            db.query(models.CheckpointDetail)
            .join(
                models.CheckpointHeader,
                models.CheckpointDetail.header_id == models.CheckpointHeader.id,
            )
            .options(joinedload(models.CheckpointDetail.assigned_to_user))
        )
        
        if category == "exception":
            query = query.filter(fail_result)
        elif category == "successful":
            query = query.filter(pass_result)
        elif category == "assigned":
            query = query.filter(fail_result, models.CheckpointDetail.assigned_to.isnot(None))
        elif category == "open":
            query = query.filter(fail_result, (models.CheckpointDetail.closed == False) | (models.CheckpointDetail.closed.is_(None)))
        elif category == "closed":
            query = query.filter(fail_result, models.CheckpointDetail.closed == True)
        elif category == "sap":
            query = query.filter(fail_result, models.CheckpointDetail.posted_to_sap == True)
        elif category == "sap_posted":
            query = query.filter(fail_result, models.CheckpointDetail.posted_to_sap == True)
        elif category == "sap_pending":
            query = query.filter(
                fail_result,
                (models.CheckpointDetail.posted_to_sap == False) | (models.CheckpointDetail.posted_to_sap.is_(None)),
                (models.CheckpointDetail.closed == False) | (models.CheckpointDetail.closed.is_(None))
            )
        # For 'total', we don't apply result filter, return everything
        
        rows = (
            query.order_by(
                models.CheckpointHeader.inspection_date.desc(),
                models.CheckpointDetail.id.desc()
            )
            .all()
        )
        
        detail_rows = [
            {
                "id": detail.id,
                "header_id": detail.header_id,
                "inspection_no": detail.header.inspection_no if detail.header else None,
                "inspection_date": detail.header.inspection_date if detail.header else None,
                "shift": detail.header.shift if detail.header else None,
                "plant": detail.header.plant if detail.header else None,
                "department": detail.header.department if detail.header else None,
                "equipment": detail.header.equipment if detail.header else None,
                "sub_equipment": detail.header.sub_equipment if detail.header else None,
                "checked_by": detail.header.checked_by if detail.header else None,
                "observation": detail.observation,
                "ideal_condition": detail.ideal_condition,
                "parameter_value": detail.parameter_value,
                "result": detail.result,
                "remark": detail.remark,
                "image_path": detail.image_path,
                "assigned_operator_name": detail.assigned_to_user.username if getattr(detail, "assigned_to_user", None) else None,
                "status": "Closed" if detail.closed else ("Posted To SAP" if detail.posted_to_sap else "Pending")
            }
            for detail in rows
        ]

        return detail_rows + header_rows
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database details error: {str(e)}")


# ===========================================================
# SAP INTEGRATION MODULE
# ===========================================================

import os
def get_next_notification_number() -> str:
    counter_file = "scratch/sap_counter.txt"
    os.makedirs("scratch", exist_ok=True)
    if os.path.exists(counter_file):
        try:
            with open(counter_file, "r") as f:
                val = int(f.read().strip())
        except Exception:
            val = 5000000000
    else:
        val = 5000000000
    
    val += 1
    try:
        with open(counter_file, "w") as f:
            f.write(str(val))
    except Exception as e:
        print("Error saving sap_counter.txt:", e)
    return str(val)


@app.post("/api/mock-sap/create-notification")
def mock_create_notification(payload: dict):
    required = ["notification_type", "plant", "planner_group", "equipment", "observation", "ideal_condition", "actual_condition"]
    for r in required:
        if r not in payload or not payload[r]:
            raise HTTPException(status_code=400, detail=f"Missing mock SAP payload field: {r}")
            
    num = get_next_notification_number()
    return {
        "notification_number": num,
        "status": "SUCCESS",
        "message": "Notification Created"
    }


from app.services import sap_service
from fastapi import Header

@app.post("/api/exception/{id}/post-to-sap")
def post_exception_to_sap(
    id: int,
    x_user_role: str | None = Header(None),
    x_user_name: str | None = Header(None),
    db: Session = Depends(get_db)
):
    # 1. Role Validation
    if not x_user_role:
        raise HTTPException(status_code=403, detail="User role header missing")
        
    role_lower = x_user_role.lower()
    if role_lower not in ["admin", "administrator", "area incharge"]:
        raise HTTPException(status_code=403, detail="Only Admins or Area Incharges can post to SAP")
        
    username = x_user_name or "Unknown User"
    
    # 2. Find Exception Record
    detail = db.query(models.CheckpointDetail).filter(models.CheckpointDetail.id == id).first()
    if not detail:
        raise HTTPException(status_code=404, detail="Exception record not found")
        
    # Check if already posted
    if detail.posted_to_sap:
        raise HTTPException(status_code=400, detail="Already Posted To SAP")
        
    # Check if closed
    if detail.closed:
        raise HTTPException(status_code=400, detail="Closed exception cannot be posted to SAP")
        
    # 3. Get associated header
    header = detail.header
    
    # 4. Get equipment master for planner group & plant code
    equipment_master = None
    if header:
        equipment_master = (
            db.query(models.Equipment)
            .filter(
                models.Equipment.plant == header.plant,
                models.Equipment.department == header.department,
                models.Equipment.equipment == header.equipment
            )
            .first()
        )
        
    # 5. Validate fields for SAP
    missing_fields = sap_service.validate_payload(detail, header, equipment_master)
    if missing_fields:
        sap_service.logger.error(f"Validation failure for Exception ID {id}: missing fields {missing_fields}")
        raise HTTPException(
            status_code=400,
            detail=f"Required SAP fields missing: {', '.join(missing_fields)}"
        )
        
    # 6. Build SAP payload
    payload = sap_service.build_payload(detail, header, equipment_master)
    
    # 7. Call SAP Service
    try:
        response_data = sap_service.create_notification(payload, username)
    except Exception as e:
        sap_service.logger.error(f"SAP service posting failed for Exception ID {id}: {str(e)}")
        raise HTTPException(status_code=500, detail="SAP Service Connection Failed")
        
    # 8. Save SAP response in DB
    try:
        updated_detail = sap_service.save_response(id, response_data, username, db)
    except Exception as e:
        db.rollback()
        sap_service.logger.error(f"Failed to update database for Exception ID {id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update Exception Record in Database")
        
    return {
        "success": True,
        "notification_number": updated_detail.sap_notification_number,
        "status": "Posted To SAP"
    }

@app.post("/api/sap/post")
def sap_post_custom(
    payload: schemas.SapPostRequest,
    db: Session = Depends(get_db)
):
    try:
        updated_detail = crud.post_to_sap(db, payload)
        return {
            "success": True,
            "notification_no": updated_detail.sap_notification_number,
            "message": "Notification Posted Successfully"
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal Server Error")
