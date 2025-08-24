import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Room } from './room';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class RoomService {
  constructor(private http: HttpClient, private api: ApiService) {}

  getRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(this.api.rooms.all);
  }

  addRoom(room: Room): Observable<any> {
    return this.http.post(this.api.rooms.new, room);
  }

  deleteRoom(id: number): Observable<any> {
    return this.http.delete(this.api.rooms.delete + id);
  }

  updateRoom(room: Room): Observable<any> {
    return this.http.patch(this.api.rooms.replace + room.id, room);
  }
}
