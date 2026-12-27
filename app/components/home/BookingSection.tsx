'use client';

import { useState, useRef, useEffect } from 'react';
import { MapPin, Calendar, Clock, ChevronDown, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';


const locations: string[] = [
    // Car Wash & Valeting Dublin - 13 locations
    'Trinity Street, City Centre, Dublin',
    'Arnotts Multistory, City Centre, Dublin',
    'North Dublin Swords, North Dublin',
    'The Spire (Clerys) Multistory Carpark, City Centre, Dublin',
    'St Stephens Green, City Centre, Dublin',
    'RCSI, City Centre, Dublin',
    'Dun Laoghaire Bloomfields Shopping Centre, South Dublin',
    'Dawson Street Car Park, City Centre, Dublin',
    'Fleet Street Car Park, City Centre, Dublin',
    'Dublin Airport Concierge Services, Airport, Dublin',
    'Tallaght Cross, South Dublin',
    'Carrickmines Park, South Dublin',
    'Jervis Street Car Park, City Centre, Dublin',

    // Car Valeting Dublin Airport - 6 locations
    'Terminal 1 Short Term Car Park C, Terminal 1, Dublin Airport',
    'Terminal 2 Short Term Car Park, Terminal 2, Dublin Airport',
    'Long Term RED Car Park, Long Term, Dublin Airport',
    'Terminal 1 Short Term Car Park A, Terminal 1, Dublin Airport',
    'Long Term BLUE Car Park, Long Term, Dublin Airport',
    'Long Term GREEN Car Park, Long Term, Dublin Airport',

    // Car Valeting Galway - 5 locations
    'Woodquay, City Centre, Galway',
    'Corrib Shopping Centre, Shopping Centre, Galway',
    'Eyre Square Shopping Centre, City Centre, Galway',
    'Oranmore Tesco, Oranmore, Galway',
    'Tuam Shopping Centre, Tuam, Galway',

    // Car Valet Limerick - 3 locations
    'Harveys Quay, City Centre, Limerick',
    'Cruises Street, City Centre, Limerick',
    'Arthurs Quay, City Centre, Limerick',

    // Car Valet Cork - 7 locations
    'Grand Parade, City Centre, Cork',
    'Carrolls Quay, City Centre, Cork',
    'Merchants Quay, City Centre, Cork',
    'Douglas Shopping Centre, Douglas, Cork',
    'Market Square Mallow, Mallow, Cork',
    'Charleville Shopping Centre, Charleville, Cork',
    'Shannon Airport, Airport, Cork',

    // Car Valet Service Kerry - 1 location
    'Manor West Retail Park, Tralee, Kerry',
];

const services = [
    {
        id: 'mini',
        name: 'Mini Valet',
        price: 60.00,
        description: 'Quick exterior clean and polish'
    },
    {
        id: 'delux-mini',
        name: 'Delux Mini Valet',
        price: 90.00,
        description: 'Enhanced exterior with wheel cleaning'
    },
    {
        id: 'full-interior',
        name: 'Full Valet Interior',
        price: 110.00,
        description: 'Complete interior deep clean'
    },
    {
        id: 'full',
        name: 'Full Valet',
        price: 130.00,
        description: 'Complete interior and exterior service'
    }
];

const valetServicesForVoucher: string[] = [
    'Premium Valet Service - $99',
    'Standard Valet Service - $79',
    'Express Valet Service - $59',
    'Deluxe Valet Service - $129',
];

type TabType = 'valet' | 'vouchers' | 'club';

export default function BookingSection() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<TabType>('valet');
    const [selectedLocation, setSelectedLocation] = useState<string>('');
    const [selectedDate, setSelectedDate] = useState<string>('');
    const [selectedTime, setSelectedTime] = useState<string>('');
    const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);

    // Gift Voucher state
    const [selectedServiceVoucher, setSelectedServiceVoucher] = useState<string>('');
    const [voucherMessage, setVoucherMessage] = useState<string>('');

    // Valet service state
    const [selectedService, setSelectedService] = useState<string>('');

    // Wash Club state
    const [clubLocation, setClubLocation] = useState<string>('');

    // Dropdown states
    const [showLocationDropdown, setShowLocationDropdown] = useState(false);
    const [showServiceDropdown, setShowServiceDropdown] = useState(false);
    const [showClubLocationDropdown, setShowClubLocationDropdown] = useState(false);
    const [showCalendar, setShowCalendar] = useState(false);
    const [showTimeDropdown, setShowTimeDropdown] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Refs for click outside
    const locationRef = useRef<HTMLDivElement>(null);
    const serviceRef = useRef<HTMLDivElement>(null);
    const clubLocationRef = useRef<HTMLDivElement>(null);
    const calendarRef = useRef<HTMLDivElement>(null);
    const timeRef = useRef<HTMLDivElement>(null);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (locationRef.current && !locationRef.current.contains(event.target as Node)) {
                setShowLocationDropdown(false);
            }
            if (serviceRef.current && !serviceRef.current.contains(event.target as Node)) {
                setShowServiceDropdown(false);
            }
            if (clubLocationRef.current && !clubLocationRef.current.contains(event.target as Node)) {
                setShowClubLocationDropdown(false);
            }
            if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
                setShowCalendar(false);
            }
            if (timeRef.current && !timeRef.current.contains(event.target as Node)) {
                setShowTimeDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Filter locations based on search
    const filteredLocations = locations.filter(location =>
        location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSubmit = () => {


        if (activeTab === 'valet') {
            if (!selectedLocation || !selectedService || !selectedDate || !selectedTime) {
                alert('Please fill in all fields!');
                return;
            }

            const service = services.find(s => s.id === selectedService);

            // URL parameters দিয়ে data pass করুন
            const params = new URLSearchParams({
                type: 'valet',
                location: selectedLocation,
                serviceId: selectedService,
                serviceName: service?.name || '',
                price: service?.price.toString() || '0',
                date: selectedDate,
                time: selectedTime
            });

            router.push(`/booking/${params.toString()}`);

        } else if (activeTab === 'vouchers') {
            if (!selectedServiceVoucher || !voucherMessage) {
                alert('Please fill in all fields!');
                return;
            }

            const params = new URLSearchParams({
                type: 'voucher',
                service: selectedServiceVoucher,
                message: voucherMessage
            });

            router.push(`/booking/${params.toString()}`);

        } else if (activeTab === 'club') {
            if (!clubLocation) {
                alert('Please select a location!');
                return;
            }

            const params = new URLSearchParams({
                type: 'club',
                location: clubLocation
            });

            router.push(`/booking/club?${params.toString()}`);
        }
    };

    const getTodayDate = (): string => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    };

    const getTimeSlotsForLocation = (location: string): string[] => {
        // Dublin Airport locations have different timings
        if (location.includes('Dublin Airport')) {
            return ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
        }
        // City Centre locations
        else if (location.includes('City Centre')) {
            return ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
        }
        // Shopping Centre locations
        else if (location.includes('Shopping Centre')) {
            return ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
        }
        // Default timings
        return ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
    };

    const handleLocationChange = (location: string) => {
        setSelectedLocation(location);
        setShowLocationDropdown(false);
        setSearchQuery('');
        setSelectedService(''); // Reset service selection when location changes
        if (location) {
            setSelectedDate(getTodayDate());
            const timeSlots = getTimeSlotsForLocation(location);
            setAvailableTimeSlots(timeSlots);
            setSelectedTime(timeSlots[0]);
        } else {
            setSelectedDate('');
            setAvailableTimeSlots([]);
            setSelectedTime('');
        }
    };

    const handleDateSelect = (date: string) => {
        setSelectedDate(date);
        setShowCalendar(false);
    };

    const handleTimeSelect = (time: string) => {
        setSelectedTime(time);
        setShowTimeDropdown(false);
    };

    const handleServiceSelect = (service: string) => {
        setSelectedServiceVoucher(service);
        setShowServiceDropdown(false);
    };

    const handleClubLocationSelect = (location: string) => {
        setClubLocation(location);
        setShowClubLocationDropdown(false);
    };

    // Generate calendar days
    const generateCalendarDays = () => {
        const days = [];
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();

        // Get first day of current month
        const firstDay = new Date(currentYear, currentMonth, 1);
        const startingDayOfWeek = firstDay.getDay();

        // Get last day of current month
        const lastDay = new Date(currentYear, currentMonth + 1, 0);
        const daysInMonth = lastDay.getDate();

        // Add empty cells for days before the month starts
        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push(null);
        }

        // Add all days of the month
        for (let i = 1; i <= daysInMonth; i++) {
            days.push(new Date(currentYear, currentMonth, i));
        }

        return days;
    };

    const formatDateDisplay = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    return (
        <section id="booking" className="pt-24 pb-5">
            <div className="max-w-7xl mx-auto px-4 gradient-border p-8 rounded-2xl border-2 border-dashed border-[#1F3A8A]">

                <div className="text-center mb-12 bg-yello-500">
                    <h2
                        className="
    text-4xl md:text-4xl lg:text-5xl
    font-black uppercase tracking-tight
    leading-tight
    
  "
                    >
                        <span className='bg-yellow-500 px-4 text-gray-900 rounded-2xl'>Book</span> <span className='text-red-500'>Your Service</span> 
                    </h2>

                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-300 mb-8">
                    <button
                        onClick={() => setActiveTab('valet')}
                        className={`flex-1 py-4 px-6 text-xl cursor-pointer font-bold uppercase tracking-wide transition ${activeTab === 'valet'
                            ? 'text-primary border-b-2 border-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Book Valet
                    </button>
                    <button
                        onClick={() => setActiveTab('vouchers')}
                        className={`flex-1 py-4 px-6 text-xl cursor-pointer font-bold uppercase tracking-wide transition ${activeTab === 'vouchers'
                            ? 'text-primary border-b-2 border-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Gift Vouchers
                    </button>
                    {/* <button
                        onClick={() => setActiveTab('club')}
                        className={`flex-1 py-4 px-6 text-xl font-bold uppercase tracking-wide transition ${activeTab === 'club'
                            ? 'text-primary border-b-2 border-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Wash Club
                    </button> */}
                </div>

                {/* Tab Content */}
                <div className="p-5">
                    {/* Book Valet Tab */}
                    {activeTab === 'valet' && (
                        <div className="space-y-8">
                            {/* <h3 className="text-center text-xl font-black uppercase mb-8">
                                Book Your <span className="text-primary">Valet Service</span>
                            </h3> */}

                            <div className="grid md:grid-cols-3 gap-6">
                                {/* Location Dropdown */}
                                <div className="relative md:col-span-4" ref={locationRef}>
                                    <button
                                        onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                                        className="w-full flex items-center rounded-full border border-gray-300 px-6 py-4 text-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-left"
                                    >
                                        <MapPin className="w-4 h-4 text-gray-800 mr-3 flex-shrink-0" />
                                        <span className={selectedLocation ? 'text-gray-900 truncate' : 'text-gray-800 truncate'}>
                                            {selectedLocation || 'Select Location'}
                                        </span>
                                        <ChevronDown className="w-4 h-4 text-gray-900 ml-auto flex-shrink-0" />
                                    </button>

                                    {showLocationDropdown && (
                                        <div className="absolute z-50 mt-2 w-full bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
                                            <div className="p-3 border-b border-gray-100">
                                                <div className="relative">
                                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-800" />
                                                    <input
                                                        type="text"
                                                        placeholder="Search locations..."
                                                        value={searchQuery}
                                                        onChange={(e) => setSearchQuery(e.target.value)}
                                                        className="w-full pl-10 pr-3 py-2 text-xl border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                                                    />
                                                </div>
                                            </div>
                                            <div className="max-h-64 overflow-y-auto">
                                                {filteredLocations.length > 0 ? (
                                                    filteredLocations.map((location, idx) => (
                                                        <button
                                                            key={idx}
                                                            onClick={() => handleLocationChange(location)}
                                                            className={`w-full text-left px-4 py-3 text-xl hover:bg-red-50 transition ${selectedLocation === location ? 'bg-red-50 text-primary font-medium' : 'text-gray-700'
                                                                }`}
                                                        >
                                                            {location}
                                                        </button>
                                                    ))
                                                ) : (
                                                    <div className="px-4 py-8 text-center text-xl text-gray-800">
                                                        No locations found
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Services Section - Shows after location is selected */}
                                {selectedLocation && (
                                    <div className="md:col-span-4 p-8 border-1 border-gray-300 rounded-2xl">
                                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Choose Available Service</h2>
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                            {services.map((service) => (
                                                <button
                                                    key={service.id}
                                                    onClick={() => setSelectedService(service.id)}
                                                    className={`relative overflow-hidden cursor-pointer p-6 rounded-xl border-2 transition-all text-left h-48 ${selectedService === service.id
                                                        ? 'border-blue-500 shadow-lg scale-105'
                                                        : 'border-gray-300 hover:border-blue-300 hover:shadow-md hover:scale-102'
                                                        }`}
                                                >
                                                    {/* Background Image */}
                                                    <div
                                                        className="absolute inset-0 bg-cover bg-center"
                                                        style={{ backgroundImage: `url(/images/cs-${service.id}.jpg)` }}
                                                    />
                                                    {/* Black Overlay */}
                                                    <div className={`absolute inset-0 transition-opacity ${selectedService === service.id
                                                        ? 'bg-black/50'
                                                        : 'bg-black/60 hover:bg-black/50'
                                                        }`} />
                                                    {/* Content */}
                                                    <div className="relative z-10 h-full flex flex-col justify-between">
                                                        <div>
                                                            <h3 className="font-bold pt-1 px-2 text-yellow-500 text-[24px] mb-2">{service.name}</h3>
                                                            <p className="text-xl text-gray-200 leading-relaxed">{service.description}</p>
                                                        </div>
                                                        <div className="flex justify-end">
                                                            {/* <span className="text-2xl font-bold text-white bg-primary px-4 py-2 rounded-lg shadow-lg">
                                                                €{service.price.toFixed(2)}
                                                            </span> */}
                                                        </div>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Calendar Dropdown */}
                                <div className="relative" ref={calendarRef}>
                                    <button
                                        onClick={() => setShowCalendar(!showCalendar)}
                                        className="w-full flex items-center rounded-full border border-gray-300 px-6 py-4 text-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-left"
                                    >
                                        <Calendar className="w-4 h-4 text-gray-800 mr-3 flex-shrink-0" />
                                        <span className={selectedDate ? 'text-gray-900' : 'text-gray-800'}>
                                            {selectedDate ? formatDateDisplay(selectedDate) : 'Select Date'}
                                        </span>
                                        <ChevronDown className="w-4 h-4 text-gray-800 ml-auto flex-shrink-0" />
                                    </button>

                                    {showCalendar && (
                                        <div className="absolute z-50 mt-2 w-full md:w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4">
                                            <div className="grid grid-cols-7 gap-2">
                                                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                                    <div key={day} className="text-center text-xs font-bold text-gray-800 py-2">
                                                        {day}
                                                    </div>
                                                ))}
                                                {generateCalendarDays().map((date, idx) => {
                                                    if (!date) {
                                                        return <div key={`empty-${idx}`} className="aspect-square" />;
                                                    }

                                                    const dateString = date.toISOString().split('T')[0];
                                                    const isSelected = selectedDate === dateString;
                                                    const isToday = dateString === getTodayDate();
                                                    const isPast = date < new Date(new Date().setHours(0, 0, 0, 0));

                                                    return (
                                                        <button
                                                            key={idx}
                                                            onClick={() => !isPast && handleDateSelect(dateString)}
                                                            disabled={isPast}
                                                            className={`aspect-square rounded-lg text-xl font-medium transition ${isPast
                                                                ? 'text-gray-300 cursor-not-allowed'
                                                                : isSelected
                                                                    ? 'bg-primary text-white'
                                                                    : isToday
                                                                        ? 'bg-red-50 text-primary'
                                                                        : 'hover:bg-gray-100 text-gray-700'
                                                                }`}
                                                        >
                                                            {date.getDate()}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Time Dropdown */}
                                <div className="relative" ref={timeRef}>
                                    <button
                                        onClick={() => selectedLocation && setShowTimeDropdown(!showTimeDropdown)}
                                        disabled={!selectedLocation}
                                        className={`w-full flex items-center rounded-full border border-gray-300 px-6 py-4 text-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-left ${!selectedLocation ? 'bg-gray-50 cursor-not-allowed' : ''
                                            }`}
                                    >
                                        <Clock className="w-4 h-4 text-gray-800 mr-3 flex-shrink-0" />
                                        <span className={selectedTime ? 'text-gray-900' : 'text-gray-800'}>
                                            {selectedTime || 'Select Time'}
                                        </span>
                                        <ChevronDown className="w-4 h-4 text-gray-800 ml-auto flex-shrink-0" />
                                    </button>

                                    {showTimeDropdown && selectedLocation && (
                                        <div className="absolute z-50 mt-2 w-full bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
                                            <div className="max-h-64 overflow-y-auto grid grid-cols-3 gap-2 p-3">
                                                {availableTimeSlots.map((time) => (
                                                    <button
                                                        key={time}
                                                        onClick={() => handleTimeSelect(time)}
                                                        className={`py-2 px-3 text-xl font-medium rounded-lg transition ${selectedTime === time
                                                            ? 'bg-primary text-white'
                                                            : 'bg-gray-50 text-gray-700 hover:bg-red-50 hover:text-primary'
                                                            }`}
                                                    >
                                                        {time}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Book Now Button */}
                                <button
                                    onClick={handleSubmit}
                                    disabled={!selectedLocation || !selectedService || !selectedDate || !selectedTime}
                                    className={`block w-full rounded-full py-4 text-xl font-bold uppercase tracking-widest text-white text-center transition focus:outline-none focus:ring-2 focus:ring-red-500 ${!selectedLocation || !selectedService || !selectedDate || !selectedTime
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-primary hover:bg-red-700 cursor-pointer'
                                        }`}
                                >
                                    Book Now
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Gift Vouchers Tab */}
                    {activeTab === 'vouchers' && (
                        <div className="space-y-8">
                            {/* <h3 className="text-center text-xl font-black uppercase mb-8">
                                Purchase <span className="text-primary">Gift Voucher</span>
                            </h3> */}

                            <div className="relative" ref={serviceRef}>
                                <button
                                    onClick={() => setShowServiceDropdown(!showServiceDropdown)}
                                    className="w-full flex items-center rounded-full border border-gray-300 px-6 py-4 text-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-left"
                                >
                                    <span className={selectedServiceVoucher ? 'text-gray-900 flex-1 truncate' : 'text-gray-800 flex-1'}>
                                        {selectedServiceVoucher || 'Select Valet Service'}
                                    </span>
                                    <ChevronDown className="w-4 h-4 text-gray-800 ml-2 flex-shrink-0" />
                                </button>

                                {showServiceDropdown && (
                                    <div className="absolute z-50 mt-2 w-full bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
                                        <div className="max-h-64 overflow-y-auto">
                                            {valetServicesForVoucher.map((service, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => handleServiceSelect(service)}
                                                    className={`w-full text-left px-4 py-3 text-xl hover:bg-red-50 transition ${selectedServiceVoucher === service ? 'bg-red-50 text-primary font-medium' : 'text-gray-700'
                                                        }`}
                                                >
                                                    {service}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <textarea
                                placeholder="Message on Voucher"
                                required
                                value={voucherMessage}
                                onChange={(e) => setVoucherMessage(e.target.value)}
                                rows={4}
                                className="w-full rounded-2xl border border-gray-300 px-6 py-4 text-xl focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                            />

                            <button
                                onClick={handleSubmit}
                                className="w-full rounded-full bg-primary py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                            >
                                Buy Now
                            </button>
                        </div>
                    )}

                </div>
            </div>
        </section>
    );
}