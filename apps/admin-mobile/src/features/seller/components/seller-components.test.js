const { describe, expect, it, jest } = require('@jest/globals');
const { fireEvent, render } = require('@testing-library/react-native');

jest.mock('expo-image', () => ({ Image: 'Image' }));
jest.mock('react-native/Libraries/Modal/Modal', () => ({ __esModule: true, default: 'Modal' }));

const { ProductCard } = require('@/features/seller/components/product-card');
const { QuantityModal } = require('@/features/seller/components/quantity-modal');
const { SellerCartBar } = require('@/features/seller/components/seller-cart-bar');

const product = { id: '1', name: 'Água mineral com nome longo', description: null, image_url: 'https://example.test/water.png', price: '8.50', available: true };
const item = { product, quantity: 2 };

describe('seller sales components', () => {
  it('keeps product controls accessible and disables alterations when sales are blocked', async () => {
    const onAdd = jest.fn();
    const screen = await render(<ProductCard disabled onAdd={onAdd} onDecrease={jest.fn()} onLongPress={jest.fn()} product={product} quantity={2} width={120} />);

    expect(screen.getByLabelText('Imagem de Água mineral com nome longo')).toBeTruthy();
    expect(screen.getByText('Água mineral com nome longo').props.numberOfLines).toBe(2);
    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar uma unidade de Água mineral com nome longo' }));
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('applies a valid direct quantity when closing the modal', async () => {
    const onApply = jest.fn();
    const onClose = jest.fn();
    const screen = await render(<QuantityModal onApply={onApply} onClose={onClose} product={product} quantity={2} />);

    await fireEvent.changeText(screen.getByDisplayValue('2'), '12');
    await fireEvent.press(screen.getAllByLabelText('Aplicar quantidade e fechar')[1]);
    expect(onApply).toHaveBeenCalledWith(12);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows synchronized cart details and blocks checkout when required', async () => {
    const onCheckout = jest.fn();
    const onToggle = jest.fn();
    const screen = await render(<SellerCartBar busy={false} disabled expanded items={[item]} onCheckout={onCheckout} onToggle={onToggle} total={1700} />);

    expect(screen.getByText('2 × R$ 8,50')).toBeTruthy();
    expect(screen.getAllByText('R$ 17,00').length).toBeGreaterThanOrEqual(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Recolher carrinho' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Pagamento' }));
    expect(onCheckout).not.toHaveBeenCalled();
  });
});
