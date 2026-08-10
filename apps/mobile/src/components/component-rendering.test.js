const { beforeEach, describe, expect, it, jest } = require('@jest/globals');
const { fireEvent, render } = require('@testing-library/react-native');

const mockNavigate = jest.fn();
const mockSignOut = jest.fn(async () => undefined);

jest.mock('expo-router', () => ({
  usePathname: () => '/history',
  useRouter: () => ({ navigate: mockNavigate }),
}));
jest.mock('expo-symbols', () => ({ SymbolView: 'SymbolView' }));
jest.mock('react-native-qrcode-svg', () => 'QRCode');
jest.mock('react-native/Libraries/Modal/Modal', () => ({
  __esModule: true,
  default: 'Modal',
}));
jest.mock('@/app-support/auth/auth-session-context', () => ({
  useAuthSession: () => ({ signOut: mockSignOut }),
}));

const { EmptyState } = require('@/components/feedback/empty-state');
const { SideMenu } = require('@/components/navigation/side-menu');
const { SearchInput } = require('@/components/ui/search-input');
const { HistoryEventCard } = require('@/features/history/components/history-event-card');
const { ConsumptionCardView } = require('@/features/home/components/consumption-card-view');
const { HomeFinancialSummary } = require('@/features/home/components/home-financial-summary');

const card = {
  id: 'card-component',
  customerName: 'Maria da Silva',
  eventId: 'event-component',
  venueName: 'Clube Party Hug',
  eventName: 'Noite de Verão',
  creditLimit: 90,
  consumedAmount: 190,
  amountToPay: 100,
  qrCodeValue: 'party-hug://card-component',
  status: 'active',
};

const event = {
  id: 'event-component',
  venueName: 'Clube Party Hug',
  eventName: 'Noite de Verão',
  date: '2026-08-07T20:00:00.000Z',
  creditAmount: 90,
  consumedAmount: 190,
  amountPaid: 100,
  status: 'open',
  items: [],
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('isolated component rendering', () => {
  it('renders the consumption card without an API', async () => {
    const screen = await render(<ConsumptionCardView card={card} selected />);

    expect(screen.getByText('Maria da Silva')).toBeTruthy();
    expect(screen.getByText('Clube Party Hug')).toBeTruthy();
    expect(screen.getByText('Noite de Verão')).toBeTruthy();
    expect(screen.getByText('Ativo')).toBeTruthy();
    expect(screen.getByText('Selecionado')).toBeTruthy();
    expect(screen.getByLabelText('QR Code do cartão')).toBeTruthy();
  });

  it('renders the financial summary and opens its details', async () => {
    const onPressDetails = jest.fn();
    const screen = await render(
      <HomeFinancialSummary
        hasAmountToPay
        onPressDetails={onPressDetails}
        summary={{ amountToPay: 100, availableCredit: 0, consumedAmount: 190 }}
      />,
    );

    expect(screen.getByText(/R\$\s?0,00/)).toBeTruthy();
    expect(screen.getByText(/R\$\s?190,00/)).toBeTruthy();
    expect(screen.getByText(/R\$\s?100,00/)).toBeTruthy();
    expect(screen.getByText('Excedente')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Ver detalhes do evento' }));
    expect(onPressDetails).toHaveBeenCalledTimes(1);
  });

  it('renders the menu and handles navigation, close and logout actions', async () => {
    const onClose = jest.fn();
    const screen = await render(<SideMenu onClose={onClose} visible />);

    expect(screen.getByText('Menu')).toBeTruthy();
    expect(screen.getByText('Perfil')).toBeTruthy();
    expect(screen.getByText('Histórico')).toBeTruthy();
    expect(screen.getByText('Sair')).toBeTruthy();

    await fireEvent.press(screen.getByRole('menuitem', { name: 'Perfil' }));
    expect(mockNavigate).toHaveBeenCalledWith('/profile');
    expect(onClose).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole('menuitem', { name: 'Sair' }));
    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('changes and quickly clears the search input', async () => {
    const onChangeText = jest.fn();
    const onClear = jest.fn();
    const screen = await render(
      <SearchInput
        onChangeText={onChangeText}
        onClear={onClear}
        placeholder="Pesquisar consumo"
        value="tapioca"
      />,
    );

    await fireEvent.changeText(
      screen.getByPlaceholderText('Pesquisar consumo'),
      'tapioca de carne',
    );
    expect(onChangeText).toHaveBeenCalledWith('tapioca de carne');

    await fireEvent.press(screen.getByRole('button', { name: 'Limpar pesquisa' }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('renders the history item values and opens its details', async () => {
    const onPress = jest.fn();
    const screen = await render(<HistoryEventCard event={event} onPress={onPress} />);

    expect(screen.getByText('Noite de Verão')).toBeTruthy();
    expect(screen.getByText('Clube Party Hug')).toBeTruthy();
    expect(screen.getByText('Em aberto')).toBeTruthy();
    expect(screen.getByText(/R\$\s?190,00/)).toBeTruthy();
    expect(screen.getByText(/R\$\s?100,00/)).toBeTruthy();

    await fireEvent.press(
      screen.getByRole('button', { name: 'Noite de Verão, Clube Party Hug' }),
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders the empty state and runs its action', async () => {
    const onAction = jest.fn();
    const screen = await render(
      <EmptyState
        actionLabel="Tentar novamente"
        description="Os eventos aparecerão aqui."
        onAction={onAction}
        title="Nenhum evento"
      />,
    );

    expect(screen.getByText('Nenhum evento')).toBeTruthy();
    expect(screen.getByText('Os eventos aparecerão aqui.')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
