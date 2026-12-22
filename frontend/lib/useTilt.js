// useTilt.js - our own hook: a card leans towards the mouse (3D effect)
export function useTilt(strength = 8) {
  function onMouseMove(event) {
    const card = event.currentTarget;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5; // -0.5 (left) to 0.5 (right)
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.style.transform = `perspective(700px) rotateX(${-y * strength}deg) rotateY(${x * strength}deg) translateY(-4px)`;
  }

  function onMouseLeave(event) {
    event.currentTarget.style.transform = "";
  }

  return { onMouseMove, onMouseLeave };
}
