import { Component, Input, OnInit } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
  selector: 'app-calendario-popover',
  templateUrl: './calendario-popover.page.html',
  styleUrls: ['./calendario-popover.page.scss'],
})
export class CalendarioPopoverPage implements OnInit {
  @Input() fecha: Date;
  calendarioFecha: string;
  max = new Date().getFullYear() + 3;
  today = new Date();
  min = null;
  constructor(public popOverCtrl: PopoverController) {}

  ngOnInit() {
    this.today.setHours(0, 0, 0, 0);
    this.min = this.today.toISOString().split('T')[0];
    this.calendarioFecha = this.fecha.toISOString();
  }

  async formatDate(value: any) {
    const popover = await this.popOverCtrl.getTop();
    if (popover) {
      return this.popOverCtrl.dismiss({
        fecha: value,
      });
    }
  }
}
