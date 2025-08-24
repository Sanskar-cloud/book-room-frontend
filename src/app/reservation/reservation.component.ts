import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { trigger, transition, style, animate } from '@angular/animations';

import { Reservation } from '../reservation';
import { Organization } from '../organization';
import { Room } from '../room';

import { ReservationService } from '../reservation.service';
import { OrganizationService } from '../organization.service';
import { RoomService } from '../room.service';

@Component({
  selector: 'app-bookings',
  templateUrl: './reservation.component.html',
  styleUrls: ['./reservation.component.css'],
  animations: [
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-20px)' }),
        animate('350ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ opacity: 0, transform: 'translateY(-20px)' }))
      ])
    ])
  ]
})
export class ReservationComponent implements OnInit {
  dataSource = new MatTableDataSource<Reservation>([]);
  reservationsList: Reservation[] = [];

  displayedCols: string[] = ['identifier', 'organization', 'room', 'date', 'startTime', 'endTime', 'action'];

  orgList: Organization[] = [];
  roomList: Room[] = [];

  // form data
  createForm: Reservation = this.initReservation();
  editReservationId?: number;
  editIdentifier: string = '';
  editDate?: Date;
  editStart?: string;
  editEnd?: string;

  // feedback messages
  infoMsg = '';
  errorMsg = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private bookingService: ReservationService,
    private orgService: OrganizationService,
    private rmService: RoomService
  ) {}

  ngOnInit(): void {
    this.fetchReservations();
    this.fetchOrganizations();
    this.fetchRooms();
  }

  private initReservation(): Reservation {
    return {
      id: 0,
      identifier: '',
      organization: new Organization(0, ''),
      room: new Room(0, '', '', 0, false, 0, 0),
      date: new Date(),
      startTime: '',
      endTime: ''
    };
  }

  // ---------- LOADERS ----------
  fetchReservations(): void {
    this.bookingService.getReservations().subscribe(res => {
      this.reservationsList = res;
      this.dataSource.data = res;
      this.dataSource.paginator = this.paginator;
    });
  }

  fetchOrganizations(): void {
    this.orgService.getOrganizations().subscribe(res => this.orgList = res);
  }

  fetchRooms(): void {
    this.rmService.getRooms().subscribe(res => this.roomList = res);
  }

  // ---------- CREATE ----------
  saveReservation(): void {
    if (!this.isReservationValid(this.createForm)) {
      this.showError('All fields must be filled properly.');
      return;
    }

    if (this.reservationsList.some(r => r.identifier.toLowerCase() === this.createForm.identifier.toLowerCase())) {
      this.showError('Identifier already exists.');
      return;
    }

    this.bookingService.addReservation(this.createForm.organization.id, this.createForm.room.id, this.createForm)
      .subscribe({
        next: () => {
          this.showInfo('Reservation created!');
          this.fetchReservations();
          this.createForm = this.initReservation();
        },
        error: (err) => this.showError(err.error || 'Unable to save reservation.')
      });
  }

  // ---------- DELETE ----------
  removeReservation(id: number): void {
    this.bookingService.deleteReservation(id).subscribe({
      next: () => this.fetchReservations(),
      error: () => this.showError('Delete failed.')
    });
  }

  // ---------- UPDATE ----------
  applyUpdate(): void {
    const target = this.reservationsList.find(r => r.id === this.editReservationId);
    if (!target) return;

    if (this.editIdentifier && (this.editIdentifier.length < 2 || this.editIdentifier.length > 20)) {
      this.showError('Identifier must be between 2 and 20 characters.');
      return;
    }

    if (this.editDate && this.editDate < new Date()) {
      this.showError('Cannot choose a past date.');
      return;
    }

    if (this.editStart && this.editEnd && this.editEnd <= this.editStart) {
      this.showError('End time must be later than start time.');
      return;
    }

    const updated: Reservation = {
      ...target,
      identifier: this.editIdentifier || target.identifier,
      date: this.editDate || target.date,
      startTime: this.editStart || target.startTime,
      endTime: this.editEnd || target.endTime
    };

    this.bookingService.updateReservation(updated).subscribe({
      next: () => {
        this.showInfo('Reservation updated!');
        this.fetchReservations();
        this.resetUpdateForm();
      },
      error: (err) => this.showError(err.error || 'Update failed.')
    });
  }

  // ---------- HELPERS ----------
  private isReservationValid(r: Reservation): boolean {
    return !!(r.identifier && r.organization.id && r.room.id && r.date && r.startTime && r.endTime);
  }

  formatTime(time: string): string {
    if (!time) return '';
    const [h, m] = time.split(':');
    const t = new Date();
    t.setHours(+h, +m);
    return t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  resetUpdateForm(): void {
    this.editReservationId = undefined;
    this.editIdentifier = '';
    this.editDate = undefined;
    this.editStart = undefined;
    this.editEnd = undefined;
  }

  private showInfo(msg: string): void {
    this.infoMsg = msg;
    setTimeout(() => this.infoMsg = '', 3000);
  }

  private showError(msg: string): void {
    this.errorMsg = msg;
    setTimeout(() => this.errorMsg = '', 3000);
  }
}
