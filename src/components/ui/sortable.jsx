import * as React from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToHorizontalAxis, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { CSS } from '@dnd-kit/utilities';
import { cn } from '@/lib/utils';

// Drag-and-drop reorderable list built on dnd-kit, in the shadcn style:
//
//   <Sortable items={ids} onReorder={(ids) => ...}>
//     {rows.map((r) => (
//       <SortableItem key={r.id} id={r.id}>
//         ...row content...
//         <SortableHandle aria-label={`Reorder ${r.label}`} />
//       </SortableItem>
//     ))}
//   </Sortable>
//
// Only a SortableHandle starts a drag, so the rest of the row keeps its own
// click behavior. Keyboard reordering (Space, then arrow keys) comes for free.

const SortableItemContext = React.createContext(null);

function composeRefs(...refs) {
  return (node) => {
    refs.forEach((ref) => {
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    });
  };
}

function Sortable({ items, onReorder, orientation = 'vertical', children }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const vertical = orientation === 'vertical';

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const from = items.indexOf(active.id);
    const to = items.indexOf(over.id);
    if (from < 0 || to < 0) return;
    onReorder?.(arrayMove(items, from, to), { from, to, id: active.id });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[vertical ? restrictToVerticalAxis : restrictToHorizontalAxis]}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={items} strategy={vertical ? verticalListSortingStrategy : horizontalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}

const SortableItem = React.forwardRef(
  ({ id, className, draggingClassName, style, children, ...props }, ref) => {
    const sortable = useSortable({ id });
    const { setNodeRef, transform, transition, isDragging } = sortable;
    return (
      <SortableItemContext.Provider value={sortable}>
        <div
          ref={composeRefs(setNodeRef, ref)}
          data-dragging={isDragging ? '' : undefined}
          style={{ ...style, transform: CSS.Transform.toString(transform), transition }}
          className={cn('relative', isDragging && 'z-10', className, isDragging && draggingClassName)}
          {...props}
        >
          {children}
        </div>
      </SortableItemContext.Provider>
    );
  },
);
SortableItem.displayName = 'SortableItem';

const SortableHandle = React.forwardRef(({ className, children, ...props }, ref) => {
  const sortable = React.useContext(SortableItemContext);
  if (!sortable) throw new Error('SortableHandle must be used inside a SortableItem');
  const { attributes, listeners, setActivatorNodeRef, isDragging } = sortable;
  return (
    <button
      type="button"
      ref={composeRefs(setActivatorNodeRef, ref)}
      {...attributes}
      {...listeners}
      data-dragging={isDragging ? '' : undefined}
      className={cn('touch-none cursor-grab active:cursor-grabbing outline-none', className)}
      {...props}
    >
      {children ?? <i className="ti ti-grip-vertical text-[13px]" aria-hidden />}
    </button>
  );
});
SortableHandle.displayName = 'SortableHandle';

export { Sortable, SortableItem, SortableHandle, arrayMove };
