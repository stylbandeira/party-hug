const { beforeEach, describe, expect, it, jest } = require('@jest/globals');
const { fireEvent, render } = require('@testing-library/react-native');

const mockNavigate = jest.fn();
const mockDismissTo = jest.fn();
const mockBack = jest.fn();
let mockCanGoBack = true;
const mockSignOut = jest.fn(async () => undefined);
const mockAuthSubmit = jest.fn(async () => ({
  token: 'journey-token',
  user: { id: 'user-1', name: 'Pessoa', email: 'pessoa@partyhug.test' },
}));

jest.mock('expo-router', () => ({
  usePathname: () => '/history',
  useRouter: () => ({
    back: mockBack,
    canGoBack: () => mockCanGoBack,
    dismissTo: mockDismissTo,
    navigate: mockNavigate,
  }),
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
jest.mock('@/features/auth/view-models/use-auth-view-model', () => ({
  AUTH_OPTIONS: [
    { label: 'Entrar', value: 'login' },
    { label: 'Criar conta', value: 'signup' },
  ],
  useAuthViewModel: () => ({
    copy: {
      description: 'Entre para continuar aproveitando seus eventos.',
      submitLabel: 'Entrar',
      title: 'Boas-vindas!',
    },
    email: '',
    error: undefined,
    isLoading: false,
    isSignup: false,
    isSubmitting: false,
    mode: 'login',
    name: '',
    password: '',
    setEmail: jest.fn(),
    setMode: jest.fn(),
    setName: jest.fn(),
    setPassword: jest.fn(),
    submit: mockAuthSubmit,
  }),
}));
jest.mock('@/features/seller/view-models/use-seller-home-view-model', () => ({
  useSellerHomeViewModel: () => ({
    establishments: [],
    events: [],
    invitations: [],
    isLoading: false,
    reload: jest.fn(),
    respond: jest.fn(),
  }),
}));

const { EmptyState } = require('@/components/feedback/empty-state');
const { SideMenu } = require('@/components/navigation/side-menu');
const { BackButton } = require('@/components/navigation/back-button');
const { SearchInput } = require('@/components/ui/search-input');
const { AppButton } = require('@/components/ui/app-button');
const { HistoryEventCard } = require('@/features/history/components/history-event-card');
const { AuthForm } = require('@/features/auth/views/auth-form');
const { CardSelector } = require('@/features/home/components/card-selector');
const { ConsumptionCardView } = require('@/features/home/components/consumption-card-view');
const { HomeFinancialSummary } = require('@/features/home/components/home-financial-summary');
const { SellerHomeView } = require('@/features/seller/views/seller-home-view');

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
  mockCanGoBack = true;
});

describe('isolated component rendering', () => {
  it('shows the authenticated menu on the seller home screen', async () => {
    const screen = await render(<SellerHomeView />);

    await fireEvent.press(screen.getByRole('button', { name: 'Abrir menu' }));
    expect(screen.getAllByText('Vender produtos')).toHaveLength(2);
    expect(screen.getAllByText('Sair')).toHaveLength(2);
  });

  it('handles reusable button variants and disabled state consistently', async () => {
    const onPrimaryPress = jest.fn();
    const onDisabledPress = jest.fn();
    const primary = await render(
      <AppButton label="Confirmar" onPress={onPrimaryPress} variant="primary" />,
    );

    await fireEvent.press(primary.getByRole('button', { name: 'Confirmar' }));
    expect(onPrimaryPress).toHaveBeenCalledTimes(1);
    await primary.unmount();

    const disabled = await render(
      <AppButton disabled label="Indisponível" onPress={onDisabledPress} variant="secondary" />,
    );
    const disabledButton = disabled.getByRole('button', { name: 'Indisponível' });

    expect(disabledButton.props.accessibilityState).toEqual({ busy: false, disabled: true });
    await fireEvent.press(disabledButton);
    expect(onDisabledPress).not.toHaveBeenCalled();
  });

  it('submits login and returns the authenticated session', async () => {
    const onAuthenticated = jest.fn();
    const screen = await render(<AuthForm onAuthenticated={onAuthenticated} />);

    expect(screen.getByText('Boas-vindas!')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));

    expect(mockAuthSubmit).toHaveBeenCalledTimes(1);
    expect(onAuthenticated).toHaveBeenCalledWith(
      expect.objectContaining({ token: 'journey-token' }),
    );
  });

  it('changes the selected consumption card', async () => {
    const onSelect = jest.fn();
    const secondCard = {
      ...card,
      id: 'card-component-2',
      eventName: 'Festival Party Hug',
      eventId: 'event-component-2',
    };
    const screen = await render(
      <CardSelector
        cards={[card, secondCard]}
        onSelect={onSelect}
        selectedCardId={card.id}
      />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Festival Party Hug' }));
    expect(onSelect).toHaveBeenCalledWith('card-component-2');

    onSelect.mockClear();
    await fireEvent(screen.getByLabelText('Selecionar cartão'), 'momentumScrollEnd', {
      nativeEvent: { contentOffset: { x: 500 } },
    });
    expect(onSelect).toHaveBeenCalledWith('card-component-2');
  });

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
    expect(screen.getByText('Início')).toBeTruthy();
    expect(screen.getByText('Vender produtos')).toBeTruthy();
    expect(screen.getByText('Sair')).toBeTruthy();

    await fireEvent.press(screen.getByRole('menuitem', { name: 'Início' }));
    expect(mockDismissTo).toHaveBeenCalledWith('/');
    expect(mockNavigate).not.toHaveBeenCalledWith('/');
    expect(onClose).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole('menuitem', { name: 'Vender produtos' }));
    expect(mockNavigate).toHaveBeenCalledWith('/events');
    expect(onClose).toHaveBeenCalledTimes(2);

    await fireEvent.press(screen.getByRole('menuitem', { name: 'Sair' }));
    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('uses Expo Router history for the shared internal-screen back action', async () => {
    const screen = await render(<BackButton />);

    await fireEvent.press(screen.getByRole('button', { name: 'Voltar' }));
    expect(mockBack).toHaveBeenCalledTimes(1);
    expect(mockDismissTo).not.toHaveBeenCalled();
  });

  it('returns to Home when an internal screen has no navigation history', async () => {
    mockCanGoBack = false;
    const screen = await render(<BackButton />);

    await fireEvent.press(screen.getByRole('button', { name: 'Voltar' }));

    expect(mockBack).not.toHaveBeenCalled();
    expect(mockDismissTo).toHaveBeenCalledWith('/');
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
