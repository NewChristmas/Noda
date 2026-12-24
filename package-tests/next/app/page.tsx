// A Server Component: parts such as `Tabs.List` and helpers such as `formatPhone` have to work here, too.
import { Button, Card, countries, formatPhone, Tabs, Tooltip } from 'noda-ui';
import { PaperPlaneRight } from 'lucevias';

export default function Home() {
  return (
    <main>
      <Tabs>
        <Tabs.List aria-label="Sections">
          <Tabs.Tab id="cards">Cards</Tabs.Tab>
          <Tabs.Tab id="deposits">Deposits</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id="cards">
          <Card>
            <Card.Header title="Everyday card" />
            <Card.Body>{formatPhone('9123456789', countries[0])}</Card.Body>
          </Card>
        </Tabs.Panel>
        <Tabs.Panel id="deposits">Your deposits</Tabs.Panel>
      </Tabs>
      <Tooltip content="Send now">
        <Button>
          <PaperPlaneRight />
          Send
        </Button>
      </Tooltip>
    </main>
  );
}
