
import layer0 from '../assets/layers/layer-0.png';
import layer1 from '../assets/layers/layer-1.png';
import layer2 from '../assets/layers/layer-2.png';
import layer3 from '../assets/layers/layer-3.png';
import layer4 from '../assets/layers/layer-4.png';
import meta from './tileset-meta.json';

// The five pre-rendered pixel layers are real image assets; the metadata keeps deterministic anchors.
export const tileset = {
  ...meta,
  images: [layer0, layer1, layer2, layer3, layer4],
};
