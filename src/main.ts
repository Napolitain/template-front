import { greet } from './lib/greet';
import { watchMotion } from './motion';

const field = document.querySelector('#name');
const greeting = document.querySelector('[role="status"] h1');
const controls = document.querySelector('#personalize');

if (field instanceof HTMLInputElement && greeting && controls instanceof HTMLElement) {
    const update = () => {
        greeting.textContent = greet(field.value);
    };
    field.addEventListener('input', update);
    update();
    controls.hidden = false;
}

const canvas = document.querySelector('canvas');
const toggle = document.querySelector('#motion');
if (canvas && toggle instanceof HTMLButtonElement) {
    watchMotion(canvas, toggle, async () => {
        const { mount } = await import('./water');
        return mount(canvas);
    });
}
