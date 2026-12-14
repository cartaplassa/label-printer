import { BarcodeFields } from '@/components/fields/barcode-fields';
import { useBarcode, useConfigActions } from '@/store';

export function BarcodeContent() {
    const barcode = useBarcode();
    const { updateBarcode } = useConfigActions();
    return <BarcodeFields value={barcode} onChange={updateBarcode} />;
}
