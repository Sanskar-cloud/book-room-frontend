import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Reservation } from './reservation';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  constructor(private http: HttpClient, private api: ApiService) {}

  getReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.api.reservations.all);
  }

  addReservation(orgId: number, roomId: number, reservation: Reservation): Observable<any> {
    return this.http.post(this.api.reservations.new(orgId, roomId), reservation);
  }

  deleteReservation(id: number): Observable<any> {
    return this.http.delete(this.api.reservations.delete + id);
  }

  updateReservation(reservation: Reservation): Observable<any> {
    return this.http.patch(this.api.reservations.replace + reservation.id, reservation);
  }
}
