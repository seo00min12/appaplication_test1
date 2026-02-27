import { useState, useEffect, useMemo, ChangeEvent, useCallback } from 'react';
import { Smartphone, Calculator, Info, ChevronRight, CreditCard, ReceiptText, Search, ChevronLeft, Check, X, Filter, ArrowUpDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatNumber, parseNumber } from './utils/format';

type DiscountType = 'SUPPORT' | 'PLAN';
type TabType = 'DEVICE_INFO' | 'INVENTORY' | 'CALCULATOR';
type Manufacturer = 'ALL' | 'SAMSUNG' | 'APPLE' | 'OTHER';

interface InternetPlan {
  id: string;
  name_ko: string;
  monthly_price_krw: number;
  speed_label_ko: string;
  category_ko: string;
}

interface InventoryDetail {
  color: string;
  capacity: string;
  stock: number;
  modelCode: string;
}

interface Device {
  id: string;
  name: string;
  model: string;
  price: number;
  releaseDate: string;
  mnpSubsidy: number;
  installmentPrincipal: number;
  manufacturer: Manufacturer;
  stock: number;
  image: string;
  specsShort: { label: string; value: string }[];
  specsFull: { label: string; value: string }[];
  inventoryDetails?: InventoryDetail[];
}

const MOCK_DEVICES: Device[] = [
  {
    id: '1',
    name: '홍미노트 14 5G',
    model: 'X-RN14',
    price: 319000,
    releaseDate: '2025-06-26',
    mnpSubsidy: 125000,
    installmentPrincipal: 194000,
    manufacturer: 'OTHER',
    stock: 15,
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=800&auto=format&fit=crop',
    specsShort: [
      { label: 'CPU', value: 'Dimensity 7025-Ultra' },
      { label: 'RAM', value: '8GB' },
      { label: '저장용량', value: '256GB' },
      { label: '화면 크기', value: '6.67인치' }
    ],
    specsFull: [
      { label: 'OS', value: '안드로이드 14' },
      { label: 'CPU', value: 'MediaTek Dimensity 7025-Ultra' },
      { label: 'RAM', value: '8GB' },
      { label: '저장용량', value: '256GB (외장 미지원)' },
      { label: '디스플레이', value: '6.67인치 Amoled' },
      { label: '카메라', value: '전면 2,000만 / 후면 1억 800만 + 800만 + 200만' },
      { label: '배터리', value: '5,110mAh' },
      { label: '충전/단자', value: 'C타입' }
    ],
    inventoryDetails: [
      { color: '미드나이트 블랙', capacity: '256GB', stock: 5, modelCode: 'RN14_256' },
      { color: '민트', capacity: '256GB', stock: 7, modelCode: 'RN14_256' },
      { color: '라벤더', capacity: '256GB', stock: 3, modelCode: 'RN14_256' }
    ]
  },
  {
    id: '2',
    name: '아이폰 16 Pro',
    model: 'A3293',
    price: 1550000,
    releaseDate: '2024-09-20',
    mnpSubsidy: 150000,
    installmentPrincipal: 1400000,
    manufacturer: 'APPLE',
    stock: 8,
    image: 'https://images.unsplash.com/photo-1727210162509-32863836371c?q=80&w=800&auto=format&fit=crop',
    specsShort: [
      { label: 'CPU', value: 'A18 Pro' },
      { label: 'RAM', value: '8GB' },
      { label: '저장용량', value: '128GB' },
      { label: '화면 크기', value: '6.3인치' }
    ],
    specsFull: [
      { label: 'OS', value: 'iOS 18' },
      { label: 'CPU', value: 'A18 Pro (6코어)' },
      { label: 'RAM', value: '8GB' },
      { label: '저장용량', value: '128GB' },
      { label: '디스플레이', value: '6.3인치 Super Retina XDR' },
      { label: '카메라', value: '전면 1,200만 / 후면 4,800만 + 4,800만 + 1,200만' },
      { label: '배터리', value: '3,577mAh' },
      { label: '충전/단자', value: 'C타입 (USB 3)' }
    ],
    inventoryDetails: [
      { color: '내추럴 티타늄', capacity: '128GB', stock: 3, modelCode: 'A3293_128' },
      { color: '데저트 티타늄', capacity: '128GB', stock: 2, modelCode: 'A3293_128' },
      { color: '화이트 티타늄', capacity: '256GB', stock: 3, modelCode: 'A3293_256' }
    ]
  },
  {
    id: '3',
    name: '갤럭시 S24 Ultra',
    model: 'SM-S928N',
    price: 1698400,
    releaseDate: '2024-01-31',
    mnpSubsidy: 500000,
    installmentPrincipal: 1198400,
    manufacturer: 'SAMSUNG',
    stock: 23,
    image: 'https://images.unsplash.com/photo-1706530615462-81165640832d?q=80&w=800&auto=format&fit=crop',
    specsShort: [
      { label: 'CPU', value: 'Snapdragon 8 Gen 3' },
      { label: 'RAM', value: '12GB' },
      { label: '저장용량', value: '256GB' },
      { label: '화면 크기', value: '6.8인치' }
    ],
    specsFull: [
      { label: 'OS', value: '안드로이드 14' },
      { label: 'CPU', value: 'Snapdragon 8 Gen 3 for Galaxy' },
      { label: 'RAM', value: '12GB' },
      { label: '저장용량', value: '256GB' },
      { label: '디스플레이', value: '6.8인치 Dynamic AMOLED 2X' },
      { label: '카메라', value: '전면 1,200만 / 후면 2억 + 5,000만 + 1,200만 + 1,000만' },
      { label: '배터리', value: '5,000mAh' },
      { label: '충전/단자', value: 'C타입 / S펜 지원' }
    ],
    inventoryDetails: [
      { color: '티타늄 블랙', capacity: '256GB', stock: 10, modelCode: 'S928_256' },
      { color: '티타늄 그레이', capacity: '256GB', stock: 8, modelCode: 'S928_256' },
      { color: '티타늄 옐로우', capacity: '512GB', stock: 5, modelCode: 'S928_512' }
    ]
  }
];

const TERM_INTEREST_RATES: Record<number, number> = {
  0: 0,    // 현금완납
  12: 5.9,
  24: 5.9,
  36: 5.9,
  48: 5.9,
};

export default function App() {
  // 상태 관리
  const [activeTab, setActiveTab] = useState<TabType>('DEVICE_INFO');
  const [devicePrice, setDevicePrice] = useState<string>('1,500,000');
  const [supportFund, setSupportFund] = useState<string>('400,000');
  const [extraSubsidy, setExtraSubsidy] = useState<string>('0');
  const [planPrice, setPlanPrice] = useState<string>('80,000');
  const [discountType, setDiscountType] = useState<DiscountType>('SUPPORT');
  const [installmentMonths, setInstallmentMonths] = useState<number>(24);

  // 인터넷 요금제 관련 상태
  const [internetPlans, setInternetPlans] = useState<InternetPlan[]>([]);
  const [categories, setCategories] = useState<string[]>(['전체']);
  const [selectedPlan, setSelectedPlan] = useState<InternetPlan | null>(null);
  const [isPlanDrawerOpen, setIsPlanDrawerOpen] = useState(false);
  const [isSpecModalOpen, setIsSpecModalOpen] = useState(false);
  const [planSearchQuery, setPlanSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [planSort, setPlanSort] = useState<'name' | 'price'>('name');
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  // 할부 이자율은 할부 기간에 따라 고정됨 (원리금균등 연 5.9%)
  const interestRate = useMemo(() => (installmentMonths === 0 ? 0 : 5.9), [installmentMonths]);

  // 인터넷 요금제 데이터 가져오기
  const fetchPlans = useCallback(async () => {
    setIsLoadingPlans(true);
    setPlanError(null);
    try {
      const [plansRes, catsRes] = await Promise.all([
        fetch(`/api/plans/skt-internet?q=${planSearchQuery}&category=${selectedCategory}&sort=${planSort}`),
        fetch('/api/plans/skt-internet/categories')
      ]);
      
      if (!plansRes.ok || !catsRes.ok) throw new Error('Failed to fetch');
      
      const plans = await plansRes.json();
      const cats = await catsRes.json();
      
      setInternetPlans(plans);
      setCategories(cats);
    } catch (err) {
      setPlanError('요금제 정보를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsLoadingPlans(false);
    }
  }, [planSearchQuery, selectedCategory, planSort]);

  useEffect(() => {
    if (isPlanDrawerOpen) {
      fetchPlans();
    }
  }, [isPlanDrawerOpen, fetchPlans]);

  // 기기 정보 관련 상태
  const [selectedManufacturer, setSelectedManufacturer] = useState<Manufacturer>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(MOCK_DEVICES[0].id);
  const [inventorySearchQuery, setInventorySearchQuery] = useState('');
  const [selectedInventoryDeviceId, setSelectedInventoryDeviceId] = useState<string | null>(null);
  const [inventoryView, setInventoryView] = useState<'LIST' | 'DETAIL'>('LIST');

  const selectedDevice = useMemo(() => 
    MOCK_DEVICES.find(d => d.id === selectedDeviceId) || MOCK_DEVICES[0]
  , [selectedDeviceId]);

  const filteredDevices = useMemo(() => {
    return MOCK_DEVICES.filter(device => {
      const matchesManufacturer = selectedManufacturer === 'ALL' || device.manufacturer === selectedManufacturer;
      const matchesSearch = device.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           device.model.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesManufacturer && matchesSearch;
    });
  }, [selectedManufacturer, searchQuery]);

  const filteredInventoryDevices = useMemo(() => {
    return MOCK_DEVICES.filter(device => {
      const matchesSearch = device.name.toLowerCase().includes(inventorySearchQuery.toLowerCase()) || 
                           device.model.toLowerCase().includes(inventorySearchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [inventorySearchQuery]);

  const selectedInventoryDevice = useMemo(() => 
    MOCK_DEVICES.find(d => d.id === selectedInventoryDeviceId)
  , [selectedInventoryDeviceId]);

  const inventoryGroups = useMemo(() => {
    if (!selectedInventoryDevice?.inventoryDetails) return [];
    
    const groups: Record<string, number> = {};
    
    selectedInventoryDevice.inventoryDetails.forEach(item => {
      // 용량 파싱 (모델명_용량 형식 가정)
      let cap = item.capacity;
      if (!cap && item.modelCode.includes('_')) {
        const parts = item.modelCode.split('_');
        const capPart = parts[parts.length - 1];
        if (/^\d+$/.test(capPart)) {
          cap = `${capPart}GB`;
        }
      }
      const finalCap = cap || '기타';
      const key = `${item.color} ${finalCap}`;
      
      groups[key] = (groups[key] || 0) + item.stock;
    });
    
    return Object.entries(groups).map(([variant, stock]) => ({ variant, stock }));
  }, [selectedInventoryDevice]);

  // 계산 로직
  const calculation = useMemo(() => {
    const price = parseNumber(devicePrice);
    const support = parseNumber(supportFund);
    const extra = parseNumber(extraSubsidy);
    const plan = parseNumber(planPrice);
    
    // 할부 원금 계산
    const principal = Math.max(0, price - (discountType === 'SUPPORT' ? support : 0) - extra);
    
    // 월 할부금 계산 (원리금 균등 상환 방식)
    let monthlyInstallment = 0;
    let cashPayment = 0;
    let installmentFee = 0;

    if (installmentMonths === 0) {
      // 현금완납 모드
      monthlyInstallment = 0;
      cashPayment = principal;
      installmentFee = 0;
    } else {
      const annualRate = 0.059;
      const monthlyInterestRate = annualRate / 12;
      
      // 원리금 균등 상환 공식: P * r * (1+r)^n / ((1+r)^n - 1)
      monthlyInstallment = Math.floor(
        (principal * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, installmentMonths)) /
        (Math.pow(1 + monthlyInterestRate, installmentMonths) - 1)
      );
      
      const totalPaid = monthlyInstallment * installmentMonths;
      installmentFee = Math.max(0, totalPaid - principal);
      cashPayment = 0;
    }

    // 통신료 할인 계산 (선택약정 25%)
    const planDiscount = discountType === 'PLAN' ? Math.floor(plan * 0.25) : 0;
    const finalPlanPrice = plan - planDiscount;

    return {
      principal,
      monthlyInstallment,
      cashPayment,
      installmentFee,
      planDiscount,
      finalPlanPrice,
      totalMonthly: monthlyInstallment + finalPlanPrice
    };
  }, [devicePrice, supportFund, extraSubsidy, planPrice, discountType, installmentMonths]);

  const handleNumberChange = (setter: (val: string) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setter(formatNumber(value));
  };

  const handleSelectDevice = (device: Device) => {
    setDevicePrice(formatNumber(device.price));
    setSupportFund(formatNumber(device.mnpSubsidy));
    setActiveTab('CALCULATOR');
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* 헤더 */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-slate-100/50 px-6 py-5">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {(activeTab === 'CALCULATOR' || (activeTab === 'INVENTORY' && inventoryView === 'DETAIL')) && (
              <button 
                onClick={() => {
                  if (activeTab === 'CALCULATOR') setActiveTab('DEVICE_INFO');
                  else setInventoryView('LIST');
                }}
                className="p-2 -ml-2 hover:bg-slate-100 rounded-full transition-colors active:scale-90"
              >
                <ChevronLeft className="w-6 h-6 text-slate-600" />
              </button>
            )}
            <div className="flex flex-col">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none mb-1">
                {activeTab === 'CALCULATOR' ? '견적 계산기' : (activeTab === 'INVENTORY' && inventoryView === 'DETAIL') ? '재고 상세' : activeTab === 'INVENTORY' ? '재고 현황' : '기기 정보'}
              </h1>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                {activeTab === 'CALCULATOR' ? '견적' : activeTab === 'INVENTORY' ? '재고' : '정보'}
              </p>
            </div>
          </div>
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
            <Smartphone className="w-5 h-5 text-slate-400" />
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'CALCULATOR' && (
            <motion.div 
              key="calculator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-6 pt-6 pb-12 space-y-8"
            >
              {/* 입력 섹션 */}
              <section className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">기기 출고가</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      readOnly
                      className="w-full h-14 px-5 bg-slate-50 border border-slate-100 rounded-2xl text-base font-bold text-slate-400 shadow-sm focus:outline-none cursor-not-allowed" 
                      value={devicePrice}
                    />
                    <span className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 text-sm font-bold">원</span>
                  </div>
                  <p className="text-[10px] text-blue-500 font-bold mt-1 ml-1">자동 입력 (수정 불가)</p>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">할인 방식 선택</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-[1.25rem]">
                    <button 
                      onClick={() => setDiscountType('SUPPORT')}
                      className={`py-3 rounded-[1rem] text-xs font-bold transition-all duration-200 ${discountType === 'SUPPORT' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      공시지원금
                    </button>
                    <button 
                      onClick={() => setDiscountType('PLAN')}
                      className={`py-3 rounded-[1rem] text-xs font-bold transition-all duration-200 ${discountType === 'PLAN' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      선택약정(25%)
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">공시지원금</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        readOnly
                        className={`w-full h-14 px-5 border border-slate-100 rounded-2xl text-base font-bold shadow-sm focus:outline-none cursor-not-allowed transition-all ${discountType === 'SUPPORT' ? 'bg-slate-50 text-slate-400' : 'bg-slate-100/50 text-slate-300'}`} 
                        value={discountType === 'SUPPORT' ? supportFund : '0'}
                      />
                      <span className={`absolute right-5 top-1/2 -translate-y-1/2 text-sm font-bold transition-colors ${discountType === 'SUPPORT' ? 'text-slate-300' : 'text-slate-200'}`}>원</span>
                    </div>
                    <p className="text-[10px] text-blue-500 font-bold mt-1 ml-1">
                      {discountType === 'SUPPORT' ? '자동 입력 (수정 불가)' : '선택약정 적용 시 공시지원금 미적용'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">추가지원금</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        inputMode="numeric"
                        className="w-full h-14 px-5 bg-white border border-slate-100 rounded-2xl text-base font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                        value={extraSubsidy}
                        onChange={handleNumberChange(setExtraSubsidy)}
                      />
                      <span className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">원</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">인터넷 요금제 선택</label>
                  <button 
                    onClick={() => setIsPlanDrawerOpen(true)}
                    className="w-full h-14 px-5 bg-white border border-slate-100 rounded-2xl flex items-center justify-between shadow-sm hover:border-blue-500 transition-all group"
                  >
                    <div className="flex flex-col items-start">
                      <span className={`text-sm font-bold ${selectedPlan ? 'text-slate-900' : 'text-slate-300'}`}>
                        {selectedPlan ? selectedPlan.name_ko : '요금제를 선택해주세요'}
                      </span>
                      {selectedPlan && (
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          {selectedPlan.speed_label_ko}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-blue-600">
                        {selectedPlan ? `${formatNumber(selectedPlan.monthly_price_krw)}원` : ''}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
                    </div>
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">월 요금제 (할인 전)</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      inputMode="numeric"
                      className="w-full h-14 px-5 bg-white border border-slate-100 rounded-2xl text-base font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                      value={planPrice}
                      onChange={handleNumberChange(setPlanPrice)}
                    />
                    <span className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">원</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">할부 기간</label>
                    <div className="relative">
                      <select 
                        className="w-full h-14 px-5 bg-white border border-slate-100 rounded-2xl text-sm font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none"
                        value={installmentMonths}
                        onChange={(e) => setInstallmentMonths(Number(e.target.value))}
                      >
                        <option value={0}>현금완납</option>
                        <option value={12}>12개월</option>
                        <option value={24}>24개월</option>
                        <option value={36}>36개월</option>
                        <option value={48}>48개월</option>
                      </select>
                      <ChevronRight className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 rotate-90 w-4 h-4 pointer-events-none" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">할부 이자율(고정)</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        readOnly
                        className="w-full h-14 px-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-400 shadow-sm focus:outline-none cursor-not-allowed" 
                        value={`${interestRate}%`}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* 상세 내역 섹션 */}
              <section className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 space-y-8">
                <div className="flex items-center justify-between pb-4 border-b border-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-100 p-2 rounded-xl">
                      <ReceiptText className="w-5 h-5 text-slate-500" />
                    </div>
                    <h2 className="font-bold text-base text-slate-800">상세 견적 내역</h2>
                  </div>
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Details</span>
                </div>

                {/* 최종 월 납부금액 강조 */}
                <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl shadow-slate-900/10 relative overflow-hidden">
                  <div className="relative z-10">
                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">최종 월 납부금액</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold tracking-tight">{formatNumber(calculation.totalMonthly)}</span>
                      <span className="text-sm font-medium text-slate-400">원</span>
                    </div>
                  </div>
                  <div className="absolute -right-10 -top-10 w-32 h-32 bg-blue-600/20 rounded-full blur-[40px]" />
                </div>
                
                <div className="space-y-5 px-1">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">할부 원금</span>
                    <span className="font-bold text-slate-900 text-sm">{formatNumber(calculation.principal)}원</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">할부 기간</span>
                    <span className="font-bold text-slate-900 text-sm">{installmentMonths === 0 ? '현금완납' : `${installmentMonths}개월`}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">할부 수수료</span>
                      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">원리금균등 연 5.9%</span>
                    </div>
                    <span className="font-bold text-slate-900 text-sm">{formatNumber(calculation.installmentFee)}원</span>
                  </div>
                  
                  <div className="h-px bg-slate-50 my-2" />

                  {installmentMonths === 0 ? (
                    <div className="flex justify-between items-center py-1">
                      <span className="text-blue-600 text-[11px] font-bold uppercase tracking-wider">단말 현금완납금</span>
                      <span className="font-bold text-blue-600 text-lg">{formatNumber(calculation.cashPayment)}원</span>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">월 단말기금</span>
                      <span className="font-bold text-slate-900 text-sm">{formatNumber(calculation.monthlyInstallment)}원</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">월 통신료</span>
                    <span className="font-bold text-slate-900 text-sm">{formatNumber(calculation.finalPlanPrice)}원</span>
                  </div>
                  
                  {calculation.planDiscount > 0 && (
                    <div className="flex justify-between items-center pt-3 border-t border-slate-50 text-blue-600">
                      <span className="text-[11px] font-bold uppercase tracking-wider">선택약정 할인 (25%)</span>
                      <span className="font-bold text-sm">-{formatNumber(calculation.planDiscount)}원</span>
                    </div>
                  )}
                </div>
              </section>

              <div className="p-6 bg-blue-50/30 rounded-[1.5rem] flex gap-4 items-start border border-blue-100/30">
                <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <p className="text-[12px] text-slate-500 leading-relaxed font-medium">
                  위 견적은 참고용이며, 실제 개통 시 통신사 및 대리점의 정책에 따라 차이가 발생할 수 있습니다. 할부 이자는 원리금 균등 상환 방식으로 계산되었습니다.
                </p>
              </div>
            </motion.div>
          )}

          {activeTab === 'DEVICE_INFO' && (
            <motion.div 
              key="device-info"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-6 pt-6 pb-12 space-y-8"
            >
              {/* 제조사 탭 */}
              <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                {(['ALL', 'SAMSUNG', 'APPLE', 'OTHER'] as Manufacturer[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setSelectedManufacturer(m)}
                    className={`flex-1 py-2.5 rounded-xl text-[11px] font-bold transition-all duration-200 ${selectedManufacturer === m ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {m === 'ALL' ? '전체' : m === 'SAMSUNG' ? '삼성' : m === 'APPLE' ? '애플' : '기타'}
                  </button>
                ))}
              </div>

              {/* 검색창 */}
              <div className="relative group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="text"
                  placeholder="모델명 또는 상품명 검색"
                  className="w-full h-14 pl-12 pr-5 bg-white border border-slate-100 rounded-2xl text-sm font-medium text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* 기기 리스트 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between px-2 mb-2">
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">기기 목록</span>
                  <span className="text-[10px] font-bold text-slate-400">{filteredDevices.length}개</span>
                </div>
                    <div className="space-y-3 pr-1 custom-scrollbar">
                      {filteredDevices.map((device) => (
                        <motion.div 
                          key={device.id}
                          layoutId={device.id}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSelectDevice(device)}
                          className="relative group p-5 bg-white rounded-2xl border border-slate-100 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                                <Smartphone className="w-6 h-6 text-slate-400 group-hover:text-white transition-colors" />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-slate-800">{device.name}</span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{device.model}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-bold text-slate-900">{formatNumber(device.installmentPrincipal)}원</div>
                              <div className="text-[10px] font-bold text-slate-300 line-through">{formatNumber(device.price)}원</div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

          {activeTab === 'INVENTORY' && (
            <motion.div 
              key="inventory"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="px-6 pt-6 pb-12 space-y-8"
            >
              <AnimatePresence mode="wait">
                {inventoryView === 'LIST' ? (
                  <motion.div 
                    key="inventory-list"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between px-2">
                      <div className="flex items-center gap-3">
                        <div className="bg-slate-100 p-2.5 rounded-xl">
                          <ReceiptText className="w-5 h-5 text-slate-500" />
                        </div>
                        <h2 className="font-bold text-base text-slate-800">기기 재고 현황</h2>
                      </div>
                      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">재고</span>
                    </div>

                    {/* 재고 검색창 */}
                    <div className="relative group">
                      <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4 group-focus-within:text-blue-500 transition-colors" />
                      <input 
                        type="text"
                        placeholder="기기명을 검색하세요"
                        className="w-full h-14 pl-12 pr-5 bg-white border border-slate-100 rounded-2xl text-sm font-medium text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        value={inventorySearchQuery}
                        onChange={(e) => setInventorySearchQuery(e.target.value)}
                      />
                    </div>

                    <div className="space-y-3">
                      {filteredInventoryDevices.map((device) => (
                        <button 
                          key={device.id} 
                          onClick={() => {
                            setSelectedInventoryDeviceId(device.id);
                            setInventoryView('DETAIL');
                          }}
                          className="w-full bg-white p-5 rounded-[1.75rem] border border-slate-100 shadow-sm flex items-center justify-between group hover:border-slate-200 transition-all active:scale-[0.98]"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                              <Smartphone className="w-5 h-5 text-slate-400 group-hover:text-blue-400 transition-colors" />
                            </div>
                            <div className="flex flex-col items-start">
                              <div className="text-sm font-bold text-slate-800">{device.name}</div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="flex flex-col items-end mr-1">
                              <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-0.5">재고</span>
                              <div className={`h-8 min-w-[3.5rem] px-3 rounded-full flex items-center justify-center text-xs font-bold ${
                                device.stock > 15 
                                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                                  : device.stock > 5 
                                    ? 'bg-orange-50 text-orange-600 border border-orange-100' 
                                    : 'bg-rose-50 text-rose-600 border border-rose-100'
                              }`}>
                                {device.stock}대
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-200 group-hover:text-slate-400 transition-colors" />
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="p-6 bg-slate-900 rounded-[2rem] text-white relative overflow-hidden">
                      <div className="relative z-10 flex gap-4 items-start">
                        <div className="bg-white/10 p-2 rounded-lg backdrop-blur-md">
                          <Info className="w-4 h-4 text-white/60" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-white/90">실시간 재고 안내</p>
                          <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                            재고 현황은 실시간 판매 상황에 따라 변동될 수 있습니다. 정확한 재고 확인은 매장으로 문의해 주세요.
                          </p>
                        </div>
                      </div>
                      <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-blue-600/10 rounded-full blur-[40px]" />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="inventory-detail"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="space-y-8"
                  >
                    {/* 총 재고 카드 */}
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden">
                      <div className="relative z-10 space-y-6">
                        <div className="space-y-1">
                          <h3 className="text-xl font-bold tracking-tight">{selectedInventoryDevice?.name}</h3>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">총 재고 현황</p>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-5xl font-bold tracking-tighter text-blue-400">{selectedInventoryDevice?.stock}</span>
                          <span className="text-lg font-bold text-slate-500">대</span>
                        </div>
                      </div>
                      <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-blue-600/10 rounded-full blur-[80px]" />
                    </div>

                    {/* 상세 목록 */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between px-2">
                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">색상 및 용량별 상세</span>
                        <span className="text-[10px] font-bold text-slate-400">{inventoryGroups.length}개 항목</span>
                      </div>
                      <div className="space-y-3">
                        {inventoryGroups.map((group, i) => (
                          <div 
                            key={i}
                            className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"
                          >
                            <span className="text-sm font-bold text-slate-700">{group.variant}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-slate-900">{group.stock}</span>
                              <span className="text-[10px] font-bold text-slate-400">대</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button 
                      onClick={() => setInventoryView('LIST')}
                      className="w-full h-14 bg-slate-100 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-200 transition-all active:scale-[0.98]"
                    >
                      목록으로 돌아가기
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 요금제 선택 드로어 */}
        <AnimatePresence>
          {isPlanDrawerOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsPlanDrawerOpen(false)}
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50"
              />
              <motion.div 
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 right-0 w-full max-w-md bg-white z-50 shadow-2xl flex flex-col"
              >
                <div className="px-6 py-6 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex flex-col">
                    <h2 className="text-lg font-bold text-slate-900">요금제 선택</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">SKT 인터넷 요금제</p>
                  </div>
                  <button 
                    onClick={() => setIsPlanDrawerOpen(false)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                  >
                    <X className="w-6 h-6 text-slate-400" />
                  </button>
                </div>

                <div className="p-6 space-y-6 flex-1 overflow-y-auto custom-scrollbar">
                  {/* 검색/필터 */}
                  <div className="space-y-4">
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4" />
                      <input 
                        type="text"
                        placeholder="검색할 요금제명을 입력해주세요"
                        className="w-full h-12 pl-11 pr-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        value={planSearchQuery}
                        onChange={(e) => setPlanSearchQuery(e.target.value)}
                      />
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-4 py-2 rounded-full text-[11px] font-bold whitespace-nowrap transition-all ${selectedCategory === cat ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <Filter className="w-3 h-3 text-slate-300" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">정렬 순서</span>
                      </div>
                      <select 
                        className="text-[11px] font-bold text-slate-600 bg-transparent focus:outline-none"
                        value={planSort}
                        onChange={(e) => setPlanSort(e.target.value as any)}
                      >
                        <option value="name">이름순</option>
                        <option value="price">가격순</option>
                      </select>
                    </div>
                  </div>

                  {/* 요금제 리스트 */}
                  <div className="space-y-3">
                    {isLoadingPlans ? (
                      <div className="py-20 flex flex-col items-center justify-center gap-4">
                        <div className="w-8 h-8 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
                        <p className="text-xs font-bold text-slate-400">요금제 정보를 불러오는 중...</p>
                      </div>
                    ) : planError ? (
                      <div className="py-20 flex flex-col items-center justify-center gap-4 text-center">
                        <div className="bg-rose-50 p-4 rounded-full">
                          <Info className="w-8 h-8 text-rose-400" />
                        </div>
                        <p className="text-sm font-bold text-slate-600 leading-relaxed">
                          {planError}
                        </p>
                        <button 
                          onClick={fetchPlans}
                          className="px-6 py-2 bg-slate-100 text-slate-600 rounded-full text-xs font-bold hover:bg-slate-200 transition-all"
                        >
                          다시 시도
                        </button>
                      </div>
                    ) : (
                      internetPlans.map((plan) => (
                        <button
                          key={plan.id}
                          onClick={() => {
                            setSelectedPlan(plan);
                            setPlanPrice(formatNumber(plan.monthly_price_krw));
                            setIsPlanDrawerOpen(false);
                          }}
                          className={`w-full p-5 rounded-2xl border text-left transition-all group ${selectedPlan?.id === plan.id ? 'border-blue-500 bg-blue-50/30' : 'border-slate-100 hover:border-slate-200 bg-white shadow-sm'}`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{plan.name_ko}</span>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{plan.speed_label_ko}</span>
                            </div>
                            <span className="text-base font-bold text-slate-900">{formatNumber(plan.monthly_price_krw)}원</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-slate-100 rounded text-[9px] font-bold text-slate-500 uppercase tracking-wider">{plan.category_ko}</span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            </>
          )}

          {/* 상세 스펙 모달 */}
          {isSpecModalOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSpecModalOpen(false)}
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60]"
              />
              <motion.div 
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="fixed inset-x-0 bottom-0 bg-white z-[70] rounded-t-[3rem] shadow-2xl max-h-[85vh] flex flex-col"
              >
                <div className="px-8 py-8 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex flex-col">
                    <h2 className="text-xl font-bold text-slate-900">상세 스펙</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedDevice.name}</p>
                  </div>
                  <button 
                    onClick={() => setIsSpecModalOpen(false)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                  >
                    <X className="w-6 h-6 text-slate-400" />
                  </button>
                </div>
                <div className="p-8 overflow-y-auto custom-scrollbar">
                  <div className="space-y-6">
                    {selectedDevice.specsFull.map((spec, i) => (
                      <div key={i} className="flex justify-between items-start gap-8 pb-4 border-b border-slate-50 last:border-0">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider w-24 shrink-0">{spec.label}</span>
                        <span className="text-sm font-bold text-slate-800 text-right">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </main>
      {/* 하단 탭바 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-slate-100/50 px-10 py-5 flex justify-around items-center max-w-md mx-auto z-40 rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.02)]">
        <button 
          onClick={() => setActiveTab('DEVICE_INFO')}
          className={`relative flex flex-col items-center gap-1.5 transition-all active:scale-90 ${activeTab === 'DEVICE_INFO' || activeTab === 'CALCULATOR' ? 'text-blue-600' : 'text-slate-300'}`}
        >
          <Smartphone className={`w-6 h-6 transition-transform ${activeTab === 'DEVICE_INFO' || activeTab === 'CALCULATOR' ? 'scale-110' : 'scale-100'}`} />
          <span className="text-[10px] font-bold uppercase tracking-widest">정보</span>
          {(activeTab === 'DEVICE_INFO' || activeTab === 'CALCULATOR') && (
            <motion.div layoutId="nav-dot" className="absolute -bottom-2 w-1 h-1 bg-blue-600 rounded-full" />
          )}
        </button>
        <button 
          onClick={() => setActiveTab('INVENTORY')}
          className={`relative flex flex-col items-center gap-1.5 transition-all active:scale-90 ${activeTab === 'INVENTORY' ? 'text-blue-600' : 'text-slate-300'}`}
        >
          <ReceiptText className={`w-6 h-6 transition-transform ${activeTab === 'INVENTORY' ? 'scale-110' : 'scale-100'}`} />
          <span className="text-[10px] font-bold uppercase tracking-widest">재고</span>
          {activeTab === 'INVENTORY' && (
            <motion.div layoutId="nav-dot" className="absolute -bottom-2 w-1 h-1 bg-blue-600 rounded-full" />
          )}
        </button>
      </nav>
    </div>
  );
}
