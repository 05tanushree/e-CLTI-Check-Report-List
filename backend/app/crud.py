from email import header

from sqlalchemy.orm import Session, joinedload
from app import models, schemas
from datetime import date, datetime

def get_users(db: Session):
    return db.query(models.User).all()


def update_user(db: Session, user_id: int, user):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()

    if not db_user:
        return None

    db_user.employee_id = user.employee_id
    db_user.user_type = user.user_type
    db_user.username = user.username
    db_user.mobile = user.mobile
    db_user.email = user.email
    db_user.role = user.role
    db_user.department = user.department
    db_user.company = user.company
    db_user.password = user.password

    db.commit()
    db.refresh(db_user)

    return db_user


def delete_user(db: Session, user_id: int):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()

    if not db_user:
        return None

    db.delete(db_user)
    db.commit()

    return db_user

def create_plant(db, plant):

    new_plant = models.Plant(
        plant_name=plant.plant_name,
        plant_code=plant.plant_code
    )

    db.add(new_plant)
    db.commit()
    db.refresh(new_plant)

    return new_plant


def get_plants(db):

    return db.query(models.Plant).all()


def update_plant(db, plant_id, plant):

    existing = (
        db.query(models.Plant)
        .filter(models.Plant.id == plant_id)
        .first()
    )

    if not existing:
        return None

    existing.plant_name = plant.plant_name
    existing.plant_code = plant.plant_code
    existing.status = plant.status

    db.commit()
    db.refresh(existing)

    return existing


def delete_plant(db, plant_id):

    existing = (
        db.query(models.Plant)
        .filter(models.Plant.id == plant_id)
        .first()
    )

    if not existing:
        return None

    db.delete(existing)
    db.commit()

    return existing

# ==========================
# Equipment CRUD
# ==========================

def create_equipment(db, equipment):

    new_equipment = models.Equipment(

        plant=equipment.plant,

        plant_code=equipment.plant_code,

        department=equipment.department,

        equipment=equipment.equipment,

        sub_equipment=equipment.sub_equipment,

        sap_department=equipment.sap_department,

        sap_equipment=equipment.sap_equipment,

        planner_group=equipment.planner_group

    )

    db.add(new_equipment)

    db.commit()

    db.refresh(new_equipment)

    return new_equipment


def get_equipments(db):

    return db.query(models.Equipment).all()


def update_equipment(db, equipment_id, equipment):

    existing = db.query(models.Equipment).filter(
        models.Equipment.id == equipment_id
    ).first()

    if existing is None:
        return None

    existing.plant = equipment.plant
    existing.plant_code = equipment.plant_code
    existing.department = equipment.department
    existing.equipment = equipment.equipment
    existing.sub_equipment = equipment.sub_equipment
    existing.sap_department = equipment.sap_department
    existing.sap_equipment = equipment.sap_equipment
    existing.planner_group = equipment.planner_group

    db.commit()

    db.refresh(existing)

    return existing



# ==========================
# Lookup Tables
# ==========================

def get_departments(db):

    return db.query(models.Department).all()


def get_equipment_lookup(db):

    return db.query(models.EquipmentLookup).all()

def delete_equipment(db: Session, equipment_id: int):

    equipment = (
        db.query(models.Equipment)
        .filter(models.Equipment.id == equipment_id)
        .first()
    )

    if equipment is None:
        return None

    db.delete(equipment)
    db.commit()

    return equipment

def create_checkpoint(db, checkpoint):

    new_checkpoint = models.Checkpoint(

        plant=checkpoint.plant,

        department=checkpoint.department,

        equipment=checkpoint.equipment,

        sub_equipment=checkpoint.sub_equipment,

        sap_notification=checkpoint.sap_notification,

        observation=checkpoint.observation,

        inspection_method=checkpoint.inspection_method,

        sap_equipment=checkpoint.sap_equipment,

        ideal_condition=checkpoint.ideal_condition,

        min_value=checkpoint.min_value,

        max_value=checkpoint.max_value,

        uom=checkpoint.uom

    )

    db.add(new_checkpoint)

    db.commit()

    db.refresh(new_checkpoint)

    return new_checkpoint

def get_checkpoints(db):

    return db.query(models.Checkpoint).all()

def get_checkpoint_by_filter(

    db: Session,

    plant: str,

    department: str,

    equipment: str,

    sub_equipment: str

):

    return (

        db.query(models.Checkpoint)

        .filter(

            models.Checkpoint.plant == plant,

            models.Checkpoint.department == department,

            models.Checkpoint.equipment == equipment,

            models.Checkpoint.sub_equipment == sub_equipment

        )

        .all()

    )

def update_checkpoint(db, checkpoint_id, checkpoint):

    db_checkpoint = (

        db.query(models.Checkpoint)

        .filter(models.Checkpoint.id == checkpoint_id)

        .first()

    )

    if not db_checkpoint:

        return None

    db_checkpoint.plant = checkpoint.plant

    db_checkpoint.department = checkpoint.department

    db_checkpoint.equipment = checkpoint.equipment

    db_checkpoint.sub_equipment = checkpoint.sub_equipment

    db_checkpoint.sap_notification = checkpoint.sap_notification

    db_checkpoint.observation = checkpoint.observation

    db_checkpoint.inspection_method = checkpoint.inspection_method

    db_checkpoint.sap_equipment = checkpoint.sap_equipment

    db_checkpoint.ideal_condition = checkpoint.ideal_condition

    db_checkpoint.min_value = checkpoint.min_value

    db_checkpoint.max_value = checkpoint.max_value

    db_checkpoint.uom = checkpoint.uom

    db.commit()

    db.refresh(db_checkpoint)

    return db_checkpoint

def delete_checkpoint(db, checkpoint_id):

    checkpoint = (

        db.query(models.Checkpoint)

        .filter(models.Checkpoint.id == checkpoint_id)

        .first()

    )

    if checkpoint is None:

        return None

    db.delete(checkpoint)

    db.commit()

    return True


def generate_inspection_number(db: Session):

    today = datetime.now().strftime("%Y%m%d")

    prefix = f"CLTI-{today}-"

    last_record = (
        db.query(models.CheckpointHeader)
        .filter(
            models.CheckpointHeader.inspection_no.like(f"{prefix}%")
        )
        .order_by(models.CheckpointHeader.id.desc())
        .first()
    )

    if last_record:

        last_number = int(
            last_record.inspection_no.split("-")[-1]
        ) + 1

    else:

        last_number = 1

    return f"{prefix}{last_number:04d}"

def create_checkpoint_header(
    db: Session,
    checkpoint: schemas.CheckpointHeaderCreate
):

    try:

        inspection_number = generate_inspection_number(db)

        header = models.CheckpointHeader(

            inspection_no=inspection_number,

            inspection_date=checkpoint.inspection_date,

            shift=checkpoint.shift,

            plant=checkpoint.plant,

            department=checkpoint.department,

            equipment=checkpoint.equipment,

            sub_equipment=checkpoint.sub_equipment,

            checked_by=checkpoint.checked_by,

            status="Completed"

        )

        db.add(header)

        db.flush()
        
        for item in checkpoint.details:

            detail = models.CheckpointDetail(

                header_id=header.id,

                checkpoint_id=item.checkpoint_id,

                observation=item.observation,

                inspection_method=item.inspection_method,

                ideal_condition=item.ideal_condition,

                min_value=item.min_value,

                max_value=item.max_value,

                uom=item.uom,

                parameter_value=item.parameter_value,

                result=item.result,

                remark=item.remark,

                image_path=item.image_path

            )

            db.add(detail)

        db.commit()

        db.refresh(header)

        return header
    

    except Exception as e:

        db.rollback()

        raise e
    
def get_checkpoint_headers(
    db: Session,
    date_from: date | None = None,
    date_to: date | None = None,
    plant: str | None = None,
    department: str | None = None,
    equipment: str | None = None,
    sub_equipment: str | None = None,
    shift: str | None = None,
    inspection_no: str | None = None,
):

    query = db.query(models.CheckpointHeader)

    if date_from is not None:
        query = query.filter(models.CheckpointHeader.inspection_date >= date_from)

    if date_to is not None:
        query = query.filter(models.CheckpointHeader.inspection_date <= date_to)

    if plant:
        query = query.filter(models.CheckpointHeader.plant == plant)

    if department:
        query = query.filter(models.CheckpointHeader.department == department)

    if equipment:
        query = query.filter(models.CheckpointHeader.equipment == equipment)

    if sub_equipment:
        query = query.filter(models.CheckpointHeader.sub_equipment == sub_equipment)

    if shift:
        query = query.filter(models.CheckpointHeader.shift == shift)

    if inspection_no:
        query = query.filter(models.CheckpointHeader.inspection_no.like(f"%{inspection_no}%"))

    return query.order_by(models.CheckpointHeader.id.desc()).all()

def get_checkpoint_details(
    db: Session,
    header_id: int
):

    return (
        db.query(models.CheckpointDetail)
        .filter(
            models.CheckpointDetail.header_id == header_id
        )
        .all()
    )


def get_exception_report(
    db: Session,
    date_from: date | None = None,
    date_to: date | None = None,
    plant: str | None = None,
    department: str | None = None,
    equipment: str | None = None,
    sub_equipment: str | None = None,
    shift: str | None = None,
):

    query = (
        db.query(models.CheckpointDetail)
        .join(
            models.CheckpointHeader,
            models.CheckpointDetail.header_id == models.CheckpointHeader.id,
        )
        .filter(models.CheckpointDetail.result == "FAIL")
    )

    if date_from is not None:
        query = query.filter(models.CheckpointHeader.inspection_date >= date_from)

    if date_to is not None:
        query = query.filter(models.CheckpointHeader.inspection_date <= date_to)

    if plant:
        query = query.filter(models.CheckpointHeader.plant == plant)

    if department:
        query = query.filter(models.CheckpointHeader.department == department)

    if equipment:
        query = query.filter(models.CheckpointHeader.equipment == equipment)

    if sub_equipment:
        query = query.filter(models.CheckpointHeader.sub_equipment == sub_equipment)

    if shift:
        query = query.filter(models.CheckpointHeader.shift == shift)

    rows = (
        query.order_by(
            models.CheckpointHeader.inspection_date.desc(),
            models.CheckpointHeader.id.desc(),
            models.CheckpointDetail.id.desc(),
        )
        .all()
    )

    response = []
    for detail in rows:
        equipment_master = None
        if detail.header:
            equipment_master = (
                db.query(models.Equipment)
                .filter(
                    models.Equipment.plant == detail.header.plant,
                    models.Equipment.department == detail.header.department,
                    models.Equipment.equipment == detail.header.equipment
                )
                .first()
            )
        planner_group = equipment_master.planner_group if equipment_master else None
        plant_code = equipment_master.plant_code if equipment_master else None
        
        status = "Pending"
        if detail.closed:
            status = "Closed"
        elif detail.posted_to_sap:
            status = "Posted To SAP"
        elif detail.assigned_to:
            status = "Assigned"

        response.append(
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
                "status": status,
                "sap_notification_number": detail.sap_notification_number,
                "sap_status": detail.sap_status,
                "sap_posted_date": detail.sap_posted_date,
                "sap_posted_by": detail.sap_posted_by,
                "posted_to_sap": bool(detail.posted_to_sap),
                "planner_group": planner_group,
                "plant_code": plant_code,
                "assigned_to": detail.assigned_to,
                "closed": bool(detail.closed)
            }
        )
    return response


def get_exception_assignments(
    db: Session,
    date_from: date | None = None,
    date_to: date | None = None,
    plant: str | None = None,
    department: str | None = None,
    equipment: str | None = None,
    sub_equipment: str | None = None,
    shift: str | None = None,
):

    query = (
        db.query(models.CheckpointDetail)
        .join(
            models.CheckpointHeader,
            models.CheckpointDetail.header_id == models.CheckpointHeader.id,
        )
        .options(joinedload(models.CheckpointDetail.assigned_to_user))
        .filter(models.CheckpointDetail.result == "FAIL")
    )

    if date_from is not None:
        query = query.filter(models.CheckpointHeader.inspection_date >= date_from)

    if date_to is not None:
        query = query.filter(models.CheckpointHeader.inspection_date <= date_to)

    if plant:
        query = query.filter(models.CheckpointHeader.plant == plant)

    if department:
        query = query.filter(models.CheckpointHeader.department == department)

    if equipment:
        query = query.filter(models.CheckpointHeader.equipment == equipment)

    if sub_equipment:
        query = query.filter(models.CheckpointHeader.sub_equipment == sub_equipment)

    if shift:
        query = query.filter(models.CheckpointHeader.shift == shift)

    rows = (
        query.order_by(
            models.CheckpointHeader.inspection_date.desc(),
            models.CheckpointHeader.id.desc(),
            models.CheckpointDetail.id.desc(),
        )
        .all()
    )

    response = []
    for detail in rows:
        checkpoint = None
        if detail.checkpoint_id:
            checkpoint = (
                db.query(models.Checkpoint)
                .filter(models.Checkpoint.id == detail.checkpoint_id)
                .first()
            )

        equipment_master = None
        if detail.header:
            equipment_master = (
                db.query(models.Equipment)
                .filter(
                    models.Equipment.plant == detail.header.plant,
                    models.Equipment.department == detail.header.department,
                    models.Equipment.equipment == detail.header.equipment
                )
                .first()
            )
        planner_group = equipment_master.planner_group if equipment_master else None
        plant_code = equipment_master.plant_code if equipment_master else None

        status = "Pending"
        if detail.closed:
            status = "Closed"
        elif detail.posted_to_sap:
            status = "Posted To SAP"
        elif detail.assigned_to:
            status = "Assigned"

        # Resolve SAP equipment code
        sap_equip = None
        if checkpoint and checkpoint.sap_equipment:
            sap_equip = checkpoint.sap_equipment
        elif equipment_master and equipment_master.sap_equipment:
            sap_equip = equipment_master.sap_equipment

        response.append(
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
                "sap_equipment": sap_equip,
                "sap_notification": detail.sap_notification_number if detail.sap_notification_number else (checkpoint.sap_notification if checkpoint else None),
                "status": status,
                "assigned_to": detail.assigned_to,
                "assigned_employee_id": detail.assigned_to_user.employee_id if getattr(detail, "assigned_to_user", None) else None,
                "assigned_operator_name": detail.assigned_to_user.username if getattr(detail, "assigned_to_user", None) else None,
                "assigned_date": detail.assigned_date,
                "assigned_by": detail.assigned_by,
                "closed": bool(detail.closed),
                "closed_date": detail.closed_date,
                "closed_by": detail.closed_by,
                "post_to_sap": bool(detail.post_to_sap),
                "sap_notification_number": detail.sap_notification_number,
                "sap_status": detail.sap_status,
                "sap_posted_date": detail.sap_posted_date,
                "sap_posted_by": detail.sap_posted_by,
                "posted_to_sap": bool(detail.posted_to_sap),
                "planner_group": planner_group,
                "plant_code": plant_code
            }
        )

    return response


def delete_checkpoint_header(db: Session, header_id: int):

    header = (
        db.query(models.CheckpointHeader)
        .filter(models.CheckpointHeader.id == header_id)
        .first()
    )

    if header is None:
        return None

    db.delete(header)
    db.commit()

    return header


def update_exception_assignment(db: Session, detail_id: int, payload: schemas.ExceptionAssignmentUpdate):
    detail = (
        db.query(models.CheckpointDetail)
        .filter(models.CheckpointDetail.id == detail_id)
        .first()
    )

    if not detail:
        return None

    if payload.assigned_to is not None:
        detail.assigned_to = payload.assigned_to

    if payload.assigned_date is not None:
        detail.assigned_date = payload.assigned_date

    if payload.assigned_by is not None:
        detail.assigned_by = payload.assigned_by

    if payload.closed is not None:
        detail.closed = payload.closed

    if payload.closed_date is not None:
        detail.closed_date = payload.closed_date

    if payload.closed_by is not None:
        detail.closed_by = payload.closed_by

    if payload.post_to_sap is not None:
        detail.post_to_sap = payload.post_to_sap

    if payload.remark is not None:
        detail.remark = payload.remark

    db.commit()
    db.refresh(detail)

    return detail


# ==========================
# Checkpoint Report CRUD
# ==========================

def get_checkpoint_report(
    db: Session,
    date_from: date | None = None,
    date_to: date | None = None,
    plant: str | None = None,
    department: str | None = None,
    equipment: str | None = None,
    sub_equipment: str | None = None,
    shift: str | None = None,
    inspection_no: str | None = None,
):
    query = db.query(models.CheckpointHeader)

    if date_from is not None:
        query = query.filter(models.CheckpointHeader.inspection_date >= date_from)

    if date_to is not None:
        query = query.filter(models.CheckpointHeader.inspection_date <= date_to)

    if plant:
        query = query.filter(models.CheckpointHeader.plant == plant)

    if department:
        query = query.filter(models.CheckpointHeader.department == department)

    if equipment:
        query = query.filter(models.CheckpointHeader.equipment == equipment)

    if sub_equipment:
        query = query.filter(models.CheckpointHeader.sub_equipment == sub_equipment)

    if shift:
        query = query.filter(models.CheckpointHeader.shift == shift)

    if inspection_no:
        query = query.filter(models.CheckpointHeader.inspection_no.like(f"%{inspection_no}%"))

    headers = query.order_by(models.CheckpointHeader.id.desc()).all()

    response = []
    for header in headers:
        response.append({
            "id": header.id,
            "inspection_no": header.inspection_no,
            "inspection_date": header.inspection_date,
            "shift": header.shift,
            "plant": header.plant,
            "department": header.department,
            "equipment": header.equipment,
            "sub_equipment": header.sub_equipment,
            "checked_by": header.checked_by,
            "status": header.status or "Completed",
        })
    return response


def get_checkpoint_report_details(db: Session, header_id: int):
    details = (
        db.query(models.CheckpointDetail)
        .filter(models.CheckpointDetail.header_id == header_id)
        .all()
    )

    response = []
    for detail in details:
        response.append({
            "id": detail.id,
            "observation": detail.observation,
            "inspection_method": detail.inspection_method,
            "ideal_condition": detail.ideal_condition,
            "min_value": detail.min_value,
            "max_value": detail.max_value,
            "uom": detail.uom,
            "parameter_value": detail.parameter_value,
            "result": detail.result,
            "remark": detail.remark,
            "image_path": detail.image_path,
        })
    return response

def post_to_sap(db: Session, request_data: schemas.SapPostRequest, user_name: str = "Admin"):
    detail = db.query(models.CheckpointDetail).filter(models.CheckpointDetail.id == request_data.detail_id).first()
    if not detail:
        raise ValueError("Detail not found")

    if not detail.assigned_to:
        raise ValueError("Cannot post to SAP: Exception is not assigned.")
    if detail.closed:
        raise ValueError("Cannot post to SAP: Exception is already closed.")
    if detail.post_to_sap:
        raise ValueError("Cannot post to SAP: Already posted.")

    year_str = datetime.now().strftime("%Y")
    last_posted = (
        db.query(models.CheckpointDetail)
        .filter(models.CheckpointDetail.sap_notification_number.like(f"HZL{year_str}%"))
        .order_by(models.CheckpointDetail.id.desc())
        .first()
    )
    
    if last_posted and last_posted.sap_notification_number:
        try:
            last_num = int(last_posted.sap_notification_number.replace(f"HZL{year_str}", ""))
            new_num = last_num + 1
        except ValueError:
            new_num = 1
    else:
        new_num = 1
        
    sap_notification_no = f"HZL{year_str}{new_num:05d}"
    
    detail.post_to_sap = True
    detail.sap_notification_number = sap_notification_no
    detail.sap_status = "Posted"
    detail.sap_posted_date = datetime.now()
    detail.sap_posted_by = user_name
    detail.sap_response = "Notification Created Successfully"
    detail.posted_to_sap = True
    
    db.commit()
    db.refresh(detail)
    
    return detail
