// Every export of every entry goes through the bundler, not only the ones the other pages use.
import * as main from 'noda-ui';
import * as charts from 'noda-ui/charts';
import * as editor from 'noda-ui/editor';
import * as map from 'noda-ui/map';

export default function EverythingPage() {
  const names = [main, charts, editor, map].flatMap((entry) => Object.keys(entry));
  return <p>{names.join(', ')}</p>;
}
