import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { BehaviorSubject, from, Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { WeatherHistory } from '../../models/weather.models';

@Injectable({ providedIn: 'root' })
export class WeatherDatabaseService {
  private sqliteConnection = new SQLiteConnection(CapacitorSQLite);
  private db!: SQLiteDBConnection;
  private isDbReady = new BehaviorSubject<boolean>(false);
  readonly dbReady$ = this.isDbReady.asObservable();

  async initializeDatabase() {
    if (this.isDbReady.getValue()) return;

    try {
      const platform = Capacitor.getPlatform();
      
      if (platform === 'web') {
        let jeepEl = document.querySelector('jeep-sqlite');
        if (!jeepEl) {
          console.log('⏳ Création de <jeep-sqlite> car absent du DOM...');
          jeepEl = document.createElement('jeep-sqlite');
          document.body.appendChild(jeepEl);
          await new Promise(resolve => setTimeout(resolve, 800));
        }
        await this.sqliteConnection.initWebStore();
      }

      // Créer ou ouvrir la base de données
      this.db = await this.sqliteConnection.createConnection(
        'weather_db',   // nom de la base
        false,          // encrypted ?
        'no-encryption', // chiffrement (optionnel)
        1,               // version
        false           // readonly ?
      );
      await this.db.open();
      await this.createTables();
      this.isDbReady.next(true);
      console.log('✅ Base SQLite initialisée');
    } catch (error) {
      console.error('❌ Erreur initialisation SQLite', error);
    }
  }

  private async createTables() {
    const query = `
      CREATE TABLE IF NOT EXISTS weather_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cityName TEXT NOT NULL,
        country TEXT NOT NULL,
        temperature INTEGER,
        apparentTemperature INTEGER,
        weatherCode INTEGER,
        weatherLabel TEXT,
        humidity INTEGER,
        pressure INTEGER,
        windSpeed INTEGER,
        minTemp INTEGER,
        maxTemp INTEGER,
        timestamp TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_timestamp ON weather_history(timestamp);
    `;
    await this.db.execute(query);
  }

  // Ajouter un relevé météo
  addWeatherRecord(record: WeatherHistory): Observable<number> {
    const query = `
      INSERT INTO weather_history (
        cityName, country, temperature, apparentTemperature,
        weatherCode, weatherLabel, humidity, pressure, windSpeed,
        minTemp, maxTemp, timestamp
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    `;
    const values = [
      record.cityName, record.country, record.temperature, record.apparentTemperature,
      record.weatherCode, record.weatherLabel, record.humidity, record.pressure, record.windSpeed,
      record.minTemp, record.maxTemp, record.timestamp
    ];
    return from(this.db.run(query, values)).pipe(map(result => result.changes?.lastId ?? -1));
  }

  // Récupérer tout l'historique (du plus récent au plus ancien)
  getAllHistory(limit = 50): Observable<WeatherHistory[]> {
    const query = `SELECT * FROM weather_history ORDER BY timestamp DESC LIMIT ?;`;
    return from(this.db.query(query, [limit])).pipe(
      map(result => result.values as WeatherHistory[])
    );
  }

  // Récupérer l'historique pour une ville spécifique
  getHistoryForCity(cityName: string, limit = 10): Observable<WeatherHistory[]> {
    const query = `SELECT * FROM weather_history WHERE cityName = ? ORDER BY timestamp DESC LIMIT ?;`;
    return from(this.db.query(query, [cityName, limit])).pipe(
      map(result => result.values as WeatherHistory[])
    );
  }

  // Supprimer un enregistrement (ex : ancien historique)
  deleteRecord(id: number): Observable<void> {
    const query = `DELETE FROM weather_history WHERE id = ?;`;
    return from(this.db.run(query, [id])).pipe(map(() => void 0));
  }

  // Tout supprimer
  clearAllHistory(): Observable<void> {
    const query = `DELETE FROM weather_history;`;
    return from(this.db.run(query)).pipe(map(() => void 0));
  }

  // Optionnel : supprimer les enregistrements de plus de X jours
  deleteOldRecords(daysToKeep = 30): Observable<void> {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() - daysToKeep);
    const query = `DELETE FROM weather_history WHERE timestamp < ?;`;
    return from(this.db.run(query, [expiryDate.toISOString()])).pipe(map(() => void 0));
  }
}