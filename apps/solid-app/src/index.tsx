/* @refresh reload */
import './styles.css';
import { render } from 'solid-js/web';
import { App } from './app/app';

const root = document.getElementById('root');
if (!root) throw new Error('#root not found');
render(() => <App />, root);
