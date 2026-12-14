from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date, datetime

class CheckpointCreate(BaseModel):

    plant: str

    department: str

    equipment: str

    sub_equipment: str

    sap_notification: str

    observation: str

    inspection_method: str

    sap_equipment: str

    ideal_condition: str

    min_value: float | None = None

    max_value: float | None = None
    
    uom: str | None = None

class CheckpointUpdate(BaseModel):

    plant: str

    department: str

    equipment: str

    sub_equipment: str

    sap_notification: str

    observation: str

    inspection_method: str

    sap_equipment: str

    ideal_condition: str

    min_value: Optional[float] = None

    max_value: Optional[float] = None

    uom: Optional[str] = None

class CheckpointResponse(BaseModel):

    id: int

    plant: str

    department: str

    equipment: str

    sub_equipment: str

    sap_notification: str

    observation: str

    inspection_method: str

    sap_equipment: str

    ideal_condition: str

    min_value: Optional[float]

    max_value: Optional[float]

    uom: Optional[str]

    class Config:
        from_attributes = True

        
class UserCreate(BaseModel):
    employee_id: str
    user_type: str
    username: str
    mobile: str
    email: EmailStr
    role: str
    department: str
    company: str
    password: str


class UserUpdate(BaseModel):
    employee_id: str
    user_type: str
    username: str
    mobile: str
    email: EmailStr
    role: str
    department: str
    company: str
    password: str


class UserResponse(BaseModel):
    id: int
    employee_id: str
    user_type: str
    username: str
    mobile: str
    email: EmailStr
    role: str
    department: str
    company: str

    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    id: int
    employee_id: str
    username: str
    role: str
    email: Optional[EmailStr] = None
    department: Optional[str] = None
    company: Optional[str] = None

    class Config:
        from_attributes = True

class PlantCreate(BaseModel):

    plant_name: str
    plant_code: str


class PlantUpdate(BaseModel):

    plant_name: str
    plant_code: str
    status: str


class PlantResponse(BaseModel):

    id: int
    plant_name: str
    plant_code: str
    status: str

    class Config:
        from_attributes = True

class EquipmentCreate(BaseModel):

    plant: str

    plant_code: str

    department: str

    equipment: str

    sub_equipment: str

    sap_department: str

    sap_equipment: str

    planner_group: Optional[str] = None


class EquipmentUpdate(BaseModel):

    plant: str

    plant_code: str

    department: str

    equipment: str

    sub_equipment: str

    sap_department: str

    sap_equipment: str

    planner_group: Optional[str] = None


class EquipmentResponse(BaseModel):

    id: int

    plant: str

    plant_code: str

    department: str

    equipment: str

    sub_equipment: str

    sap_department: Optional[str] = None

    sap_equipment: Optional[str] = None

    planner_group: Optional[str] = None

    class Config:
        from_attributes = True

class DepartmentResponse(BaseModel):

    id: int

    department_name: str

    class Config:
        from_attributes = True


class EquipmentLookupResponse(BaseModel):

    id: int

    equipment_name: str

    class Config:
        from_attributes = True

class CheckpointEntryCreate(BaseModel):

    inspection_date: date

    shift: str

    plant: str

    department: str

    equipment: str

    sub_equipment: str

    checkpoint_id: int

    observation: str

    ideal_condition: str

    min_value: Optional[float] = None

    max_value: Optional[float] = None

    uom: Optional[str] = None

    parameter_value: str

    result: str

    remark: Optional[str] = None

    image_path: Optional[str] = None

class CheckpointEntryResponse(
    CheckpointEntryCreate
):

    id: int

    created_at: datetime

    class Config:

        from_attributes = True

class CheckpointDetailCreate(BaseModel):

    checkpoint_id: int

    observation: str

    inspection_method: str

    ideal_condition: str

    min_value: Optional[float] = None

    max_value: Optional[float] = None

    uom: Optional[str] = None

    parameter_value: str

    result: str

    remark: Optional[str] = None

    image_path: Optional[str] = None

class CheckpointDetailResponse(CheckpointDetailCreate):

    id: int

    header_id: int

    class Config:

        from_attributes = True


class CheckpointHeaderCreate(BaseModel):

    inspection_date: date

    shift: str

    plant: str

    department: str

    equipment: str

    sub_equipment: str

    checked_by: str

    details: list[CheckpointDetailCreate]

class CheckpointHeaderResponse(BaseModel):

    id: int

    inspection_no: str

    inspection_date: date

    shift: str

    plant: str

    department: str

    equipment: str

    sub_equipment: str

    checked_by: str

    status: str

    created_at: datetime

    details: list[CheckpointDetailResponse] = []

    class Config:

        from_attributes = True


class ExceptionReportResponse(BaseModel):

    id: int

    header_id: int

    inspection_no: Optional[str] = None

    inspection_date: Optional[date] = None

    shift: Optional[str] = None

    plant: Optional[str] = None

    department: Optional[str] = None

    equipment: Optional[str] = None

    sub_equipment: Optional[str] = None

    checked_by: Optional[str] = None

    observation: Optional[str] = None

    ideal_condition: Optional[str] = None

    parameter_value: Optional[str] = None

    result: Optional[str] = None

    remark: Optional[str] = None

    image_path: Optional[str] = None

    status: str = "Pending"

    sap_notification_number: Optional[str] = None

    sap_status: Optional[str] = None

    sap_posted_date: Optional[datetime] = None

    sap_posted_by: Optional[str] = None

    posted_to_sap: bool = False

    planner_group: Optional[str] = None

    plant_code: Optional[str] = None

    assigned_to: Optional[int] = None

    closed: bool = False

    class Config:

        from_attributes = True


class ExceptionAssignmentUpdate(BaseModel):

    assigned_to: Optional[int] = None

    assigned_date: Optional[datetime] = None

    assigned_by: Optional[str] = None

    closed: Optional[bool] = None

    closed_date: Optional[datetime] = None

    closed_by: Optional[str] = None

    post_to_sap: Optional[bool] = None

    remark: Optional[str] = None


class ExceptionAssignmentResponse(ExceptionReportResponse):

    assigned_to: Optional[int] = None

    assigned_employee_id: Optional[str] = None

    assigned_operator_name: Optional[str] = None

    assigned_date: Optional[datetime] = None

    assigned_by: Optional[str] = None

    closed: bool = False

    closed_date: Optional[datetime] = None

    closed_by: Optional[str] = None

    post_to_sap: bool = False

class SapPostRequest(BaseModel):
    detail_id: int
    equipment: str
    plant: str
    department: str
    observation: str
    parameter_value: str
    assigned_to: int