import { useState, useMemo, useRef } from 'react';
import { Card, Empty, Skeleton, Input, Select, Button, Pagination } from 'antd';
import { FaUserMd, FaBriefcaseMedical, FaHospital, FaGraduationCap } from 'react-icons/fa';
import { useGetDoctorsQuery } from '../../redux/api/doctorApi';
import { doctorSpecialistOptions } from '../../constant/global';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/autoplay';
import './AppointmentFlow.css';

const PAGE_SIZE = 12;

const SelectDoctor = ({ selectedDoctor, onSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState(undefined);
  const [page, setPage] = useState(1);
  const searchTimeoutRef = useRef(null);

  const queryParams = useMemo(
    () => ({
      limit: PAGE_SIZE,
      page,
      ...(debouncedSearch?.trim() && { searchTerm: debouncedSearch.trim() }),
      ...(specialtyFilter && { specialist: specialtyFilter }),
    }),
    [page, debouncedSearch, specialtyFilter]
  );

  const { data, isLoading, isError } = useGetDoctorsQuery(queryParams);
  const doctors = data?.doctors || [];
  const meta = data?.meta || {};
  const total = meta?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(value);
      setPage(1);
    }, 350);
  };

  const handleSpecialtyChange = (value) => {
    setSpecialtyFilter(value ?? undefined);
    setPage(1);
  };

  const handlePageChange = (p) => {
    setPage(p);
  };

  return (
    <div className="appointment-step appointment-step--select-doctor">
      <div className="appointment-step__header">
        <div>
          <h2 className="appointment-step__title">Select Your Specialist</h2>
          <p className="appointment-step__subtitle text-muted">
            Choose from our world-class medical professionals to begin your care journey.
          </p>
        </div>
        <div className="appointment-step__count">
          {total} Doctors Available
        </div>
      </div>

      <div className="select-doctor-toolbar glass-morphism mb-4">
        <Input.Search
          placeholder="Search by name or specialty..."
          allowClear
          value={searchTerm}
          onChange={handleSearchChange}
          className="select-doctor-search"
          size="large"
        />
        <Select
          placeholder="Filter by specialty"
          options={[{ label: 'All specialties', value: null }, ...doctorSpecialistOptions]}
          value={specialtyFilter ?? null}
          onChange={handleSpecialtyChange}
          allowClear
          className="select-doctor-filter"
          size="large"
        />
      </div>

      {isLoading ? (
        <div className="select-doctor-carousel-wrap">
          <div className="d-flex gap-3 overflow-hidden">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="select-doctor-card select-doctor-card--carousel select-doctor-card--skeleton">
                <Skeleton active avatar paragraph={{ rows: 4 }} />
              </Card>
            ))}
          </div>
        </div>
      ) : isError ? (
        <Empty description="Unable to load doctors." className="py-5" />
      ) : !doctors.length ? (
        <Empty description="No doctors match your criteria." className="py-5" />
      ) : (
        <div className="select-doctor-carousel-wrap">
          <Swiper
            spaceBetween={20}
            slidesPerView={1}
            modules={[Navigation, Autoplay]}
            navigation
            breakpoints={{
              640: { slidesPerView: 1.5 },
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="select-doctor-swiper"
          >
            {doctors.map((doc) => {
              const fullName = `${doc?.firstName || ''} ${doc?.lastName || ''}`.trim() || 'Doctor';
              const isSelected = selectedDoctor?.id === doc.id;
              return (
                <SwiperSlide key={doc.id}>
                  <Card
                    className={`select-doctor-card select-doctor-card--carousel ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => onSelect(doc)}
                  >
                    <div className="doctor-card-content">
                      <div className="doctor-card-avatar">
                        {doc?.img ? (
                          <img src={doc.img} alt={fullName} />
                        ) : (
                          <div className="avatar-placeholder"><FaUserMd /></div>
                        )}
                        {isSelected && <div className="selected-badge">Selected</div>}
                      </div>
                      
                      <div className="doctor-card-info">
                        <h4 className="doctor-name">Dr. {fullName}</h4>
                        <p className="doctor-specialty">
                          <FaBriefcaseMedical className="me-2" />
                          {doc.specialization || 'Medical Specialist'}
                        </p>
                        
                        <div className="doctor-meta-grid">
                          <div className="meta-item">
                            <FaGraduationCap />
                            <span>{doc.designation || 'Consultant'}</span>
                          </div>
                          {doc.experience && (
                            <div className="meta-item">
                              <span className="meta-label">Exp:</span>
                              <span>{doc.experience} years</span>
                            </div>
                          )}
                        </div>

                        {doc.experienceHospitalName && (
                          <p className="doctor-hospital text-truncate">
                            <FaHospital className="me-2" />
                            {doc.experienceHospitalName}
                          </p>
                        )}
                        
                        <Button 
                          type={isSelected ? "primary" : "default"} 
                          block 
                          className="mt-3 select-btn"
                        >
                          {isSelected ? 'Confirmed' : 'Select Doctor'}
                        </Button>
                      </div>
                    </div>
                  </Card>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>
      )}
    </div>
  );
};

export default SelectDoctor;
