import { AudioService } from '../../services/audio';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-audio',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './audio.page.html',
  styleUrls: ['./audio.page.scss'],
})
export class AudioPage {

  status: 'idle' | 'recording' | 'paused' | 'done' = 'idle';

  statusLabel = 'Ready';
  audioUrl = '';

  stream!: MediaStream;

  constructor(private audio: AudioService) {}

  async startRecording() {

    // récupérer micro
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: true
    });

    // init service avec stream
    await this.audio.init(this.stream);

    // start recording
    this.audio.start();

    this.status = 'recording';
    this.statusLabel = 'Recording...';
  }

  pause() {
    this.audio.pause();
    this.status = 'paused';
    this.statusLabel = 'Paused';
  }

  resume() {
    this.audio.resume();
    this.status = 'recording';
    this.statusLabel = 'Recording...';
  }

  stop() {
    this.audio.stop();
    this.status = 'done';
    this.statusLabel = 'Done';

    setTimeout(() => {
      this.audioUrl = this.audio.getUrl();
    }, 300);
  }

  play() {
    this.audioUrl = this.audio.getUrl();
  }
}