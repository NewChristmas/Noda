import { Camera, CameraSlash, Images, Lock, Receipt, Trash } from 'lucevias';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { AppScreen, BackButton, IconBadge, Reason, Reasons } from './parts';

/** Explains what the camera is for before the system asks. After a “no” the photo library still does the job. */
export function AskCamera({
  isDenied = false,
  onBack,
  onAllow,
}: {
  /** The person said “no” in the system window: only the settings of the phone can change it. */
  isDenied?: boolean;
  onBack?: () => void;
  onAllow?: () => void;
}) {
  return (
    <AppScreen>
      <div className="-mb-8">
        <BackButton onPress={onBack} />
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-24">
        <EmptyState
          size="lg"
          titleLevel={1}
          title={isDenied ? 'The camera is off' : 'Scan the receipt'}
          description={
            isDenied
              ? 'Turn it on in the settings of your phone, or choose a photo you already have.'
              : 'Point the camera at it, and we’ll fill in the shop, the date and the sum.'
          }
          media={<IconBadge>{isDenied ? <CameraSlash /> : <Camera />}</IconBadge>}
          className="p-0!"
        />
        {!isDenied && (
          <Reasons>
            <Reason icon={<Receipt aria-hidden />}>The camera works only on this screen</Reason>
            <Reason icon={<Lock aria-hidden />}>Only you see your receipts</Reason>
            <Reason icon={<Trash aria-hidden />}>Delete a photo at any time</Reason>
          </Reasons>
        )}
      </div>
      <div className="flex flex-col gap-8">
        <Button size="lg" fullWidth onPress={onAllow}>
          {isDenied ? 'Open settings' : 'Continue'}
        </Button>
        <Button size="lg" variant="secondary" fullWidth>
          <Images />
          Choose a photo
        </Button>
      </div>
    </AppScreen>
  );
}
