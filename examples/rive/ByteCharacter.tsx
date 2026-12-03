import { useEffect, useState } from 'react';
import { useRive, Layout, Fit } from '@rive-app/react-webgl2';

/** Copy into your React app after installing the package described in the guide.
 * This example is not mounted in KodeArcade's production routes.
 */
export default function ByteCharacter({
  moving = false,
  reducedMotion = false,
  speed = 1,
}: {
  moving?: boolean;
  reducedMotion?: boolean;
  speed?: number;
}) {
  const [failed, setFailed] = useState(false);
  const { rive, RiveComponent } = useRive({
    src: '/rive/adventure/byte.riv',
    artboard: 'ByteFront',
    stateMachine: 'ByteState',
    autoplay: true,
    autoBind: true,
    layout: new Layout({ fit: Fit.Contain }),
    onLoadError: () => setFailed(true),
  });
  const model = rive?.viewModelInstance;

  useEffect(() => {
    if (!model) return;
    const movement = model.boolean('isMoving');
    const reduced = model.boolean('reducedMotion');
    const rate = model.number('playbackRate');
    if (movement) movement.value = moving;
    if (reduced) reduced.value = reducedMotion;
    if (rate) rate.value = speed;
  }, [model, moving, reducedMotion, speed]);

  function cheer() {
    if (!model) return;
    const movement = model.boolean('isMoving');
    if (movement) movement.value = false;
    if (reducedMotion) {
      const expression = model.number('expression');
      if (expression) expression.value = 1;
    } else {
      model.trigger('cheer')?.trigger();
    }
  }

  return (
    <div>
      <div role="img" aria-label="Byte the robot" style={{ width: 200, height: 240 }}>
        {failed ? (
          <img
            src="/rive/adventure/fallback/byte/ByteFront-normal.svg"
            width={200}
            height={240}
            alt=""
          />
        ) : (
          <RiveComponent />
        )}
      </div>
      <button type="button" disabled={!model || failed} onClick={cheer}>Cheer</button>
      <button type="button" disabled={!model || failed} onClick={() => model?.trigger('reset')?.trigger()}>Reset</button>
    </div>
  );
}
