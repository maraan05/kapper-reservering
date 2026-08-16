export interface Timeslot {
    timeslotId : number;
    startTime : Date;
    endTime : Date;
}

export interface AddTimeslotDto {
    startTime : Date;
    endTime : Date;
}

