export interface reservation {
    reservationId: number;
    timeslotId : number;
    first_Name: string;
    last_Name: string;
}

export interface addReservation {
    timeslotId : number;
    first_Name: string;
    last_Name: string;
}
