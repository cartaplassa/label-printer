import { useBarcode, useConfigActions } from '@/store';
import { BarcodeFields } from '@/components/Fields/BarcodeFields';

export function BarcodeContent() {
    const barcode = useBarcode();
    const { updateBarcode } = useConfigActions();
    return <BarcodeFields value={barcode} onChange={updateBarcode} />;
}
