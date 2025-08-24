import { Component, OnInit, ViewChild } from '@angular/core';
import { Organization } from '../organization';
import { OrganizationService } from '../organization.service';
import { Room } from '../room';
import { RoomService } from '../room.service';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { trigger, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-orgs',
  templateUrl: './organization.component.html',
  styleUrls: ['./organization.component.css'],
  animations: [
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(-50%)' }),
        animate('350ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ opacity: 0, transform: 'translateY(-20%)' }))
      ])
    ])
  ]
})
export class OrganizationComponent implements OnInit {
  allOrganizations: Organization[] = [];
  allRooms: Room[] = [];
  orgToCreate: Organization = new Organization(0, '', []);
  editedName: string = '';
  selectedOrgId: number = 0;
  orgForRoomAssign: number = 0;
  orgForRoomUnassign: number = 0;
  roomToAssign: number = 0;
  roomToUnassign: string = '';
  createMsg: string = '';
  createError: string = '';
  updateMsg: string = '';
  updateError: string = '';
  assignMsg: string = '';
  assignError: string = '';
  unassignMsg: string = '';
  unassignError: string = '';
  tableSource = new MatTableDataSource<Organization>(this.allOrganizations);
  colsToDisplay: string[] = ['id', 'name', 'rooms', 'actions'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(private orgService: OrganizationService, private roomService: RoomService) {}

  ngOnInit(): void {
    this.fetchOrganizations();
    this.fetchRooms();
  }

  ngAfterViewInit(): void {
    this.tableSource.paginator = this.paginator;
  }

  fetchOrganizations(): void {
    this.orgService.getOrganizations().subscribe((list: Organization[]) => {
      this.allOrganizations = list;
      this.tableSource = new MatTableDataSource(this.allOrganizations);
      this.tableSource.paginator = this.paginator;
    });
  }

  fetchRooms(): void {
    this.roomService.getRooms().subscribe((rooms: Room[]) => {
      this.allRooms = rooms;
    });
  }

  addOrg(): void {
    const duplicate = this.allOrganizations.find(o => o.name.toLowerCase() === this.orgToCreate.name.toLowerCase());
    if (duplicate) {
      this.displayCreateError('Organization already exists');
      return;
    }

    if (!this.orgToCreate.name.trim()) {
      this.displayCreateError('Organization name is required');
      return;
    }

    this.orgService.addOrganization(this.orgToCreate).subscribe({
      complete: () => {
        this.fetchOrganizations();
        this.orgToCreate = new Organization(0, '', []);
        this.displayCreateSuccess('Organization created successfully');
      },
      error: () => this.displayCreateError('Error creating organization')
    });
  }

  editOrg(): void {
    const org = this.allOrganizations.find(o => o.id === this.selectedOrgId);
    if (!org) return;

    if (this.editedName.trim().length < 2) {
      this.displayUpdateError('Name must have at least 2 characters');
      return;
    }

    const nameExists = this.allOrganizations.some(o => o.name === this.editedName && o.id !== org.id);
    if (nameExists) {
      this.displayUpdateError('Organization with this name already exists');
      return;
    }

    const updated = { ...org, name: this.editedName };

    this.orgService.updateOrganization(updated).subscribe({
      next: () => {
        this.fetchOrganizations();
        this.editedName = '';
        this.displayUpdateSuccess('Organization updated successfully');
      },
      error: () => this.displayUpdateError('Update failed')
    });
  }

  assignRoom(): void {
    this.orgService.addRoomToOrganization(this.orgForRoomAssign, this.roomToAssign).subscribe({
      next: () => {
        this.fetchOrganizations();
        this.fetchRooms();
        this.displayAssignSuccess('Room assigned successfully');
      },
      error: () => this.displayAssignError('Room assignment failed')
    });
  }

  unassignRoom(): void {
    if (!this.orgForRoomUnassign || !this.roomToUnassign) return;

    this.orgService.removeRoomFromOrganization(this.orgForRoomUnassign, this.roomToUnassign).subscribe({
      next: () => {
        this.fetchOrganizations();
        this.fetchRooms();
        this.displayUnassignSuccess('Room unassigned successfully');
      },
      error: () => this.displayUnassignError(`Room ${this.roomToUnassign} not linked to organization`)
    });
  }

  removeOrg(id: number): void {
    this.orgService.deleteOrganization(id).subscribe(() => this.fetchOrganizations());
  }

  // 🔹 Message Helpers
  private displayCreateSuccess(msg: string) { this.createMsg = msg; setTimeout(() => this.createMsg = '', 3000); }
  private displayCreateError(msg: string) { this.createError = msg; setTimeout(() => this.createError = '', 3000); }
  private displayUpdateSuccess(msg: string) { this.updateMsg = msg; setTimeout(() => this.updateMsg = '', 3000); }
  private displayUpdateError(msg: string) { this.updateError = msg; setTimeout(() => this.updateError = '', 3000); }
  private displayAssignSuccess(msg: string) { this.assignMsg = msg; setTimeout(() => this.assignMsg = '', 3000); }
  private displayAssignError(msg: string) { this.assignError = msg; setTimeout(() => this.assignError = '', 3000); }
  private displayUnassignSuccess(msg: string) { this.unassignMsg = msg; setTimeout(() => this.unassignMsg = '', 3000); }
  private displayUnassignError(msg: string) { this.unassignError = msg; setTimeout(() => this.unassignError = '', 3000); }
}
