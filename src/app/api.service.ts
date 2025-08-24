// src/app/services/api.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = 'https://book-room-j3xq.onrender.com';

  get organizations() {
    return {
      all: `${this.baseUrl}/organization/all`,
      new: `${this.baseUrl}/organization/new`,
      delete: `${this.baseUrl}/organization/delete/`,
      replace: `${this.baseUrl}/organization/replace/`,
      addRoom: (orgId: number, roomId: number) => `${this.baseUrl}/organization/${orgId}/add-room/${roomId}`,
      removeRoom: (orgId: number, roomName: string) => `${this.baseUrl}/organization/${orgId}/remove-room/${roomName}`
    };
  }

  get rooms() {
    return {
      all: `${this.baseUrl}/room/all`,
      new: `${this.baseUrl}/room/new`,
      delete: `${this.baseUrl}/room/delete/`,
      replace: `${this.baseUrl}/room/replace/`
    };
  }

  get reservations() {
    return {
      all: `${this.baseUrl}/reservation/all`,
      delete: `${this.baseUrl}/reservation/delete/`,
      replace: `${this.baseUrl}/reservation/replace/`,
      new: (orgId: number, roomId: number) => `${this.baseUrl}/reservation/new/${orgId}/${roomId}`
    };
  }
}
