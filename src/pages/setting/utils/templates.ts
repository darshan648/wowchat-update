// src/components/rich-message/templates.ts
import type { Templates } from './linetemplate.type';

export const imageCustomeTemplates: Templates = {
  square: [
    {
      size: '1040 × 1040 pixels',
      layouts: [
        { id: 's1-1', boxes: [{ flex: 1 }] },
        { id: 's1-2', boxes: [{ flex: 1 }, { flex: 1 }] },
        { id: 's1-3', boxes: [{ flex: 2 }, { flex: 1 }] },
        { id: 's1-4', boxes: [{ flex: 1 }, { flex: 1 }, { flex: 1 }] },
        { id: 's1-5', boxes: [{ flex: 1 }, { flex: 1 }] },
        { id: 's1-6', boxes: [{ flex: 1 }, { flex: 1 }] },
        { id: 's1-7', boxes: [{ flex: 2 }, { flex: 1 }] },
        { id: 's1-8', boxes: [{ flex: 1 }, { flex: 2 }] },
        { id: 's1-9', boxes: [{ flex: 1 }] },
        { id: 's1-10', boxes: [{ flex: 1 }, { flex: 1 }] },
        { id: 's1-11', boxes: [{ flex: 1 }, { flex: 2 }] },
        { id: 's1-12', boxes: [{ flex: 1 }, { flex: 2 }] },
      ],
    },
  ],
  landscape: [
    {
      size: '1040 × 350 pixels',
      layouts: [{ id: 'l1-1', boxes: [{ flex: 1 }] }],
    },
    {
      size: '1040 × 700 pixels',
      layouts: [
        { id: 'l2-1', boxes: [{ flex: 1 }] },
        { id: 'l2-2', boxes: [{ flex: 1 }, { flex: 1 }] },
      ],
    },
    {
      size: '1040 × 585 pixels',
      layouts: [
        { id: 'l3-1', boxes: [{ flex: 1 }] },
        { id: 'l3-2', boxes: [{ flex: 1 }, { flex: 1 }] },
        { id: 'l3-3', boxes: [{ flex: 1 }, { flex: 1 }, { flex: 1 }] },
        { id: 'l3-4', boxes: [{ flex: 1 }, { flex: 2 }] },
      ],
    },
  ],
  portrait: [
    {
      size: '1040 × 1300 pixels',
      layouts: [
        { id: 'p1-1', boxes: [{ flex: 1 }] },
        { id: 'p1-2', boxes: [{ flex: 1 }, { flex: 1 }] },
        { id: 'p1-3', boxes: [{ flex: 1 }] },
        { id: 'p1-4', boxes: [{ flex: 1 }, { flex: 1 }, { flex: 1 }] },
      ],
    },
    {
      size: '1040 × 1850 pixels',
      layouts: [
        { id: 'p2-1', boxes: [{ flex: 1 }] },
        { id: 'p2-2', boxes: [{ flex: 1 }, { flex: 1 }] },
        { id: 'p2-3', boxes: [{ flex: 2 }, { flex: 1 }] },
        { id: 'p2-4', boxes: [{ flex: 1 }, { flex: 1 }] },
      ],
    },
  ],
  custom: [
    {
      size: 'Custom (1040 × 520-2080 pixels)',
      layouts: [{ id: 'c1-1', boxes: [{ flex: 1 }] }],
    },
  ],
};
