import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface Team {
  name: string;
  logo: string;
}

interface Fixture {
  id: number;
  date: string;
  status: string;
  league: string;
  home: Team;
  away: Team;
  score: { home: number | null; away: number | null };
}

interface Player {
  id: number;
  name: string;
  age: number;
  number: number | null;
  position: string;
  photo: string;
}

type Tab = 'upcoming' | 'results' | 'squad';

@Component({
  selector: 'app-root',
  imports: [DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly http = inject(HttpClient);

  readonly tab = signal<Tab>('upcoming');
  readonly upcoming = signal<Fixture[]>([]);
  readonly results = signal<Fixture[]>([]);
  readonly squad = signal<Player[]>([]);
  readonly error = signal<string | null>(null);
  readonly loading = signal(false);

  ngOnInit(): void {
    this.load('upcoming');
    this.load('results');
    this.load('squad');
  }

  select(tab: Tab): void {
    this.tab.set(tab);
  }

  private load(tab: Tab): void {
    this.loading.set(true);
    const url = tab === 'squad' ? '/api/squad' : `/api/fixtures/${tab}`;
    this.http.get<any>(url).subscribe({
      next: (data) => {
        if (tab === 'upcoming') this.upcoming.set(data);
        else if (tab === 'results') this.results.set(data);
        else this.squad.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'Impossible de charger les données');
        this.loading.set(false);
      },
    });
  }
}
