import { Routes } from '@angular/router';
import { AichatComponent } from './aichat/aichat.component';

export const routes: Routes = [
  { path: '', component: AichatComponent },  // Default route
  { path: 'chat', component: AichatComponent }
];
