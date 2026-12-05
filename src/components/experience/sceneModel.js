export function buildScene(config) {
  const { scene, chapters } = config;
  const states = [scene.opening, ...chapters.map(chapter => chapter.scene)];
  const layers = states.map((_, index) => ({ index, centered: index - (states.length - 1) / 2 }));
  return { ...scene, states, layers, material: config.material };
}

export function layerTarget(model, chapter, layer) {
  const state = model.states[chapter] ?? model.states[0];
  const selected = chapter > 0 && layer.index === chapter - 1;
  return {
    x: selected ? state.offset : 0,
    y: layer.centered * (model.geometry.layerPitch + state.separation),
    yaw: layer.index * state.twist + (selected ? state.selectedTwist ?? 0 : 0),
    roll: layer.centered * state.fan,
    color: selected ? model.material.accent : model.material.body
  };
}
