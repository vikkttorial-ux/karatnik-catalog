import React from 'react';
import {createRoot} from 'react-dom/client';
import Showcase from './app/showcase/page';
import {startOffline} from './offline-data';
import './offline.css';
void startOffline();
createRoot(document.getElementById('root')!).render(<Showcase/>);
