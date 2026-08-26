import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Scale, ArrowRight, Gavel, Clock, Layers, Building2, ShieldCheck, CheckCircle2, ShieldAlert, AlertTriangle, Fingerprint, CircuitBoard, Radar, Hourglass, Waypoints, Microscope, MessageSquare, ScanEye } from 'lucide-angular';
import { CourtroomSequenceComponent } from './courtroom-sequence/courtroom-sequence';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule, CourtroomSequenceComponent],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css'
})
export class LandingComponent implements AfterViewInit {
  isIntroFinished = false;

  handleIntroFinished(status: any) {
    this.isIntroFinished = !!status;
  }
  readonly Scale = Scale;
  readonly ArrowRight = ArrowRight;
  readonly Gavel = Gavel;
  readonly Clock = Clock;
  readonly Layers = Layers;
  readonly Building2 = Building2;
  readonly ShieldCheck = ShieldCheck;
  readonly CheckCircle2 = CheckCircle2;
  readonly ShieldAlert = ShieldAlert;
  readonly AlertTriangle = AlertTriangle;
  readonly Fingerprint = Fingerprint;
  readonly CircuitBoard = CircuitBoard;
  readonly Radar = Radar;
  readonly Hourglass = Hourglass;
  readonly Waypoints = Waypoints;
  readonly Microscope = Microscope;
  readonly MessageSquare = MessageSquare;
  readonly ScanEye = ScanEye;

  ngAfterViewInit() {
    if (typeof window === 'undefined') return;
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show-reveal');
        } else {
          entry.target.classList.remove('show-reveal');
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -50px 0px" });
    
    document.querySelectorAll('.scroll-reveal').forEach((el) => {
      observer.observe(el);
    });
  }
}
