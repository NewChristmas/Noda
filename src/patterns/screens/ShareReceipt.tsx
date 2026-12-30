import { useState } from 'react';
import { Envelope, FilePdf, Link as LinkIcon, ShareNetwork } from 'lucevias';
import { Badge } from '../../components/Badge/Badge';
import { BalanceCard } from '../../components/BalanceCard/BalanceCard';
import { Button } from '../../components/Button/Button';
import { DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { QuickAction, QuickActions } from '../../components/QuickActions/QuickActions';
import { ResponsiveDialog } from '../../components/ResponsiveDialog/ResponsiveDialog';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { Switch } from '../../components/Switch/Switch';
import { toast, ToastRegion } from '../../components/Toast/Toast';
import { AppScreen, MainAction } from './parts';

/** The sheet shows exactly what the other person will see. Private details are hidden until you show them. */
export function ShareReceipt({ onBack, defaultOpen = false }: { onBack?: () => void; defaultOpen?: boolean }) {
  const [isOpen, setOpen] = useState(defaultOpen);
  const [isHidden, setHidden] = useState(true);
  const share = (message: string) => () => {
    setOpen(false);
    toast.success(message);
  };
  return (
    <AppScreen tone="tinted">
      <PageHeader
        title="Green Market"
        onBack={onBack ?? (() => {})}
        backLabel="Back to payments"
        actions={<Badge color="success">Paid</Badge>}
      />
      <Section variant="island">
        <BalanceCard variant="plain" title="Groceries" value={42.8} currency="USD" caption="December 28, 14:20" />
      </Section>
      <Section variant="island" title="Details">
        <DescriptionList>
          <DescriptionList.Item label="Card">Everyday •• 4417</DescriptionList.Item>
          <DescriptionList.Item label="Address">18 Garden Street</DescriptionList.Item>
          <DescriptionList.Item label="Receipt" copyText="8842-1907">
            8842-1907
          </DescriptionList.Item>
        </DescriptionList>
      </Section>
      <MainAction>
        <Button size="lg" fullWidth onPress={() => setOpen(true)}>
          <ShareNetwork />
          Share the receipt
        </Button>
      </MainAction>
      <ResponsiveDialog
        isOpen={isOpen}
        onOpenChange={setOpen}
        size="sm"
        title="Share the receipt"
        description="This is what the other person sees."
      >
        <div className="flex flex-col gap-24 pb-24">
          <Section variant="filled" aria-label="Preview">
            <DescriptionList>
              <DescriptionList.Item label="Shop">Green Market</DescriptionList.Item>
              <DescriptionList.Item label="Date">December 28, 14:20</DescriptionList.Item>
              {!isHidden && <DescriptionList.Item label="Card">•• 4417</DescriptionList.Item>}
              <DescriptionList.Item label="Total" isEmphasized>
                $42.80
              </DescriptionList.Item>
            </DescriptionList>
          </Section>
          <Switch labelPlacement="start" isSelected={isHidden} onChange={setHidden} className="w-full justify-between!">
            Hide the card number
          </Switch>
          <QuickActions aria-label="Share">
            <QuickAction icon={<LinkIcon />} onPress={share('Link copied')}>
              Link
            </QuickAction>
            <QuickAction icon={<FilePdf />} onPress={share('Saved as a PDF')}>
              PDF
            </QuickAction>
            <QuickAction icon={<Envelope />} onPress={share('Sent to your email')}>
              Email
            </QuickAction>
          </QuickActions>
        </div>
      </ResponsiveDialog>
      <ToastRegion />
    </AppScreen>
  );
}
