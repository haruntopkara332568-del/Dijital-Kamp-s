import { useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref } from 'react';
import type { WorkshopTable } from '@/src/data/workshop';
import { WORKSHOP_ACTIVITIES, type WorkshopActivity } from '@/src/data/workshopActivities';
import { WORKSHOP_ACTIVITY_COMPONENTS, WORKSHOP_ACTIVITY_PREVIEWS } from './WorkshopActivities';
import './workshopTablePanel.css';

interface WorkshopTablePanelProps {
  table: WorkshopTable;
  projectionRef: Ref<HTMLDivElement>;
  onLeave: () => void;
}

// Map the result panel onto the four corners of the display in the room image.
function displayTransform([topLeft, topRight, bottomRight, bottomLeft]: WorkshopTable['display']) {
  const dx1 = topRight.x - bottomRight.x;
  const dx2 = bottomLeft.x - bottomRight.x;
  const dx3 = topLeft.x - topRight.x + bottomRight.x - bottomLeft.x;
  const dy1 = topRight.y - bottomRight.y;
  const dy2 = bottomLeft.y - bottomRight.y;
  const dy3 = topLeft.y - topRight.y + bottomRight.y - bottomLeft.y;
  const determinant = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / determinant;
  const h = (dx1 * dy3 - dx3 * dy1) / determinant;
  const a = topRight.x - topLeft.x + g * topRight.x;
  const b = bottomLeft.x - topLeft.x + h * bottomLeft.x;
  const d = topRight.y - topLeft.y + g * topRight.y;
  const e = bottomLeft.y - topLeft.y + h * bottomLeft.y;

  // The untransformed display is 360 by 260 CSS pixels.
  return 'matrix3d(' + [
    a / 360, d / 360, 0, g / 360,
    b / 260, e / 260, 0, h / 260,
    0, 0, 1, 0,
    topLeft.x, topLeft.y, 0, 1,
  ].join(', ') + ')';
}

export function WorkshopTablePanel({ table, projectionRef, onLeave }: WorkshopTablePanelProps) {
  const [activity, setActivity] = useState<WorkshopActivity | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const selectedCard = useRef(0);
  const cards = useRef<Array<HTMLButtonElement | null>>([]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useLayoutEffect(() => {
    if (activity) headingRef.current?.focus();
    else cards.current[selectedCard.current]?.focus();
  }, [activity]);

  const moveBetweenCards = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const { key } = event;
    if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown') return;
    event.preventDefault();
    const direction = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
    const next = (index + direction + WORKSHOP_ACTIVITIES.length) % WORKSHOP_ACTIVITIES.length;
    cards.current[next]?.focus();
  };

  const Activity = activity ? WORKSHOP_ACTIVITY_COMPONENTS[activity.component] : null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="workshop-table-heading"
      className="workshop-table-dialog"
      onCancel={(event) => {
        event.preventDefault();
        onLeave();
      }}
    >
      <div ref={projectionRef} className="workshop-projection">
        {activity && Activity ? (
          <Activity key={activity.id} render={(work, result) => (
            <>
              <div className="workshop-display-world" aria-hidden="true">
                <div className="workshop-display-surface" style={{ transform: displayTransform(table.display) }}>
                  {result}
                </div>
              </div>
              <section className="workshop-table-sheet workshop-work-sheet">
                <header className="workshop-sheet-header">
                  <h2 ref={headingRef} tabIndex={-1} id="workshop-table-heading">{activity.name}</h2>
                  <div className="workshop-sheet-actions">
                    <button type="button" onClick={() => setActivity(null)}>Etkinliklere dön</button>
                    <button type="button" onClick={onLeave}>Masadan ayrıl</button>
                  </div>
                </header>
                <div className="workshop-compact-result" aria-hidden="true">{result}</div>
                <div className="workshop-work-content">{work}</div>
              </section>
            </>
          )} />
        ) : (
          <section className="workshop-table-sheet workshop-card-sheet">
            <header className="workshop-sheet-header">
              <h2 id="workshop-table-heading">Etkinlikler</h2>
              <div className="workshop-sheet-actions">
                <button type="button" onClick={onLeave}>Masadan ayrıl</button>
              </div>
            </header>
            <div className="workshop-card-strip">
              {WORKSHOP_ACTIVITIES.map((item, index) => {
                const Preview = WORKSHOP_ACTIVITY_PREVIEWS[item.preview];
                return (
                  <button
                    key={item.id}
                    ref={(button) => { cards.current[index] = button; }}
                    className="workshop-activity-card"
                    type="button"
                    onKeyDown={(event) => moveBetweenCards(event, index)}
                    onClick={() => {
                      selectedCard.current = index;
                      setActivity(item);
                    }}
                  >
                    <span className="workshop-card-preview"><Preview /></span>
                    <strong>{item.name}</strong>
                    <span>{item.description}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </dialog>
  );
}
