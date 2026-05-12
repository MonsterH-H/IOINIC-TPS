import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AudioService {

  private recorder!: MediaRecorder;
  private chunks: Blob[] = [];

  private audioBlob!: Blob;
  private audioUrl!: string;

  // ✅ IMPORTANT: doit recevoir stream
  async init(stream: MediaStream) {
    this.chunks = [];

    this.recorder = new MediaRecorder(stream);

    this.recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        this.chunks.push(e.data);
      }
    };

    this.recorder.onstop = () => {
      this.audioBlob = new Blob(this.chunks, { type: 'audio/webm' });
      this.audioUrl = URL.createObjectURL(this.audioBlob);
    };
  }

  start() {
    this.recorder.start();
  }

  pause() {
    if (this.recorder.state === 'recording') {
      this.recorder.pause();
    }
  }

  resume() {
    if (this.recorder.state === 'paused') {
      this.recorder.resume();
    }
  }

  stop() {
    this.recorder.stop();
  }

  getUrl() {
    return this.audioUrl;
  }
}