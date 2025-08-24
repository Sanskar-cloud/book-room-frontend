import { Observable } from 'rxjs';
import { HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Organization } from './organization';
import { ApiService } from './api.service';

const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  })
};

@Injectable({
  providedIn: 'root'
})
export class OrganizationService {
  constructor(private http: HttpClient, private api: ApiService) {}

  getOrganizations(): Observable<Organization[]> {
    return this.http.get<Organization[]>(this.api.organizations.all, httpOptions);
  }

  addOrganization(organization: Organization): Observable<any> {
    return this.http.post(this.api.organizations.new, organization, httpOptions);
  }

  deleteOrganization(id: number): Observable<any> {
    return this.http.delete(this.api.organizations.delete + id, httpOptions);
  }

  updateOrganization(organization: Organization): Observable<any> {
    return this.http.patch(this.api.organizations.replace + organization.id, organization, httpOptions);
  }

  addRoomToOrganization(orgId: number, roomId: number): Observable<any> {
    return this.http.patch(this.api.organizations.addRoom(orgId, roomId), {}, httpOptions);
  }

  removeRoomFromOrganization(orgId: number, roomName: string): Observable<any> {
    return this.http.post(this.api.organizations.removeRoom(orgId, roomName), {}, httpOptions);
  }
}
