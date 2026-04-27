import React, { useState, useMemo } from 'react';
import DashboardLayout from '../DashboardLayout/DashboardLayout';
import { Table, Tag, Button, Input, Select, DatePicker, Space, Modal, message, Card, Avatar } from 'antd';
import { FaEye, FaCheck, FaTimes, FaBriefcaseMedical, FaSearch, FaUserMd } from 'react-icons/fa';
import { useGetDoctorAppointmentsQuery, useGetPatientAppointmentsQuery, useUpdateAppointmentMutation } from '../../../redux/api/appointmentApi';
import useAuthCheck from '../../../redux/hooks/useAuthCheck';
import moment from 'moment';
import { Link } from 'react-router-dom';
import './Appointments.css';

const { RangePicker } = DatePicker;

const Appointments = () => {
    const { role } = useAuthCheck();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState(undefined);
    const [dateRange, setDateRange] = useState(null);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const { data: doctorData, isLoading: dLoading, refetch: dRefetch } = useGetDoctorAppointmentsQuery({}, { skip: role !== 'doctor' });
    const { data: patientData, isLoading: pLoading, refetch: pRefetch } = useGetPatientAppointmentsQuery({}, { skip: role !== 'patient' });

    const appointments = role === 'doctor' ? (doctorData || []) : (patientData || []);
    const isLoading = role === 'doctor' ? dLoading : pLoading;
    const refetch = role === 'doctor' ? dRefetch : pRefetch;

    const [updateAppointment, { isLoading: isUpdating }] = useUpdateAppointmentMutation();

    const filteredAppointments = useMemo(() => {
        let result = appointments;

        if (searchTerm) {
            result = result.filter(apt => {
                const searchTarget = role === 'doctor' 
                    ? `${apt.firstName} ${apt.lastName}`.toLowerCase()
                    : `Dr. ${apt.doctor?.firstName} ${apt.doctor?.lastName}`.toLowerCase();
                return searchTarget.includes(searchTerm.toLowerCase()) ||
                       apt.trackingId?.toLowerCase().includes(searchTerm.toLowerCase());
            });
        }

        if (statusFilter) {
            result = result.filter(apt => apt.status === statusFilter);
        }

        if (dateRange) {
            result = result.filter(apt => {
                const aptDate = moment(apt.scheduleDate);
                return aptDate.isBetween(dateRange[0], dateRange[1], 'day', '[]');
            });
        }

        return result;
    }, [appointments, searchTerm, statusFilter, dateRange, role]);

    const stats = useMemo(() => {
        return {
            total: appointments.length,
            pending: appointments.filter(a => a.status === 'pending').length,
            today: appointments.filter(a => moment(a.scheduleDate).isSame(moment(), 'day')).length,
            completed: appointments.filter(a => a.status === 'Completed').length,
        };
    }, [appointments]);

    const handleStatusUpdate = async (id, status) => {
        try {
            await updateAppointment({ id, data: { status } }).unwrap();
            message.success('Appointment status updated successfully');
            refetch();
        } catch (error) {
            message.error('Failed to update appointment status');
        }
    };

    const handleViewDetails = (record) => {
        Modal.info({
            title: 'Appointment Details',
            width: 700,
            centered: true,
            content: (
                <div className="appointment-details-modal">
                    {role === 'doctor' ? (
                        <>
                            <h4 className="mb-3">Patient Information</h4>
                            <div className="detail-row"><strong>Name:</strong> {record.firstName} {record.lastName}</div>
                            <div className="detail-row"><strong>Email:</strong> {record.email}</div>
                            <div className="detail-row"><strong>Phone:</strong> {record.phone}</div>
                            <div className="detail-row"><strong>Address:</strong> {record.address || 'N/A'}</div>
                        </>
                    ) : (
                        <>
                            <h4 className="mb-3">Doctor Information</h4>
                            <div className="detail-row"><strong>Doctor:</strong> Dr. {record.doctor?.firstName} {record.doctor?.lastName}</div>
                            <div className="detail-row"><strong>Specialization:</strong> {record.doctor?.specialization}</div>
                            <div className="detail-row"><strong>Email:</strong> {record.doctor?.email}</div>
                        </>
                    )}
                    <hr className="my-4" />
                    <h4 className="mb-3">Visit Details</h4>
                    <div className="detail-row"><strong>Tracking ID:</strong> {record.trackingId}</div>
                    <div className="detail-row"><strong>Date:</strong> {moment(record.scheduleDate).format('MMM DD, YYYY')}</div>
                    <div className="detail-row"><strong>Time:</strong> {record.scheduleTime}</div>
                    <div className="detail-row"><strong>Reason:</strong> {record.reasonForVisit}</div>
                    <div className="detail-row mt-3">
                        <Space>
                            <strong>Status:</strong> <Tag color="blue">{record.status}</Tag>
                            <strong>Payment:</strong> <Tag color="green">{record.paymentStatus}</Tag>
                        </Space>
                    </div>
                </div>
            ),
        });
    };

    const columns = [
        {
            title: role === 'doctor' ? 'Patient' : 'Doctor',
            key: 'person',
            render: (_, record) => (
                <div className="d-flex align-items-center gap-2">
                    {role === 'patient' && (
                        <Avatar src={record.doctor?.img} icon={<FaUserMd />} />
                    )}
                    <div>
                        <div className="fw-bold">
                            {role === 'doctor' 
                                ? `${record.firstName} ${record.lastName}`
                                : `Dr. ${record.doctor?.firstName} ${record.doctor?.lastName}`}
                        </div>
                        <div className="text-muted small">
                            {role === 'doctor' ? record.email : record.doctor?.specialization}
                        </div>
                        <div className="text-muted small">
                            {role === 'doctor' ? record.phone : record.doctor?.email}
                        </div>
                    </div>
                </div>
            ),
        },
        {
            title: 'Date & Time',
            key: 'datetime',
            render: (_, record) => (
                <div>
                    <div>{moment(record.scheduleDate).format('MMM DD, YYYY')}</div>
                    <div className="text-muted small">{record.scheduleTime}</div>
                </div>
            ),
        },
        {
            title: 'Contact Details',
            key: 'contact',
            render: (_, record) => (
                <div>
                    <div className="small">{role === 'doctor' ? record.email : record.doctor?.email}</div>
                    <div className="small text-muted">{role === 'doctor' ? record.phone : '—'}</div>
                </div>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const colors = {
                    pending: 'gold',
                    scheduled: 'blue',
                    Completed: 'green',
                    cancel: 'red',
                };
                return <Tag color={colors[status] || 'default'}>{status}</Tag>;
            },
        },
        {
            title: 'Actions',
            key: 'actions',
            fixed: 'right',
            width: 280,
            render: (_, record) => (
                <Space wrap size="small">
                    <Button
                        type="link"
                        icon={<FaEye />}
                        onClick={() => handleViewDetails(record)}
                        size="small"
                    >
                        View
                    </Button>
                    
                    {role === 'doctor' && (
                        <>
                            {record.prescriptionStatus === 'notIssued' ? (
                                <Link to={`/dashboard/appointment/treatment/${record.id}`}>
                                    <Button type="primary" icon={<FaBriefcaseMedical />} size="small">
                                        Treat
                                    </Button>
                                </Link>
                            ) : (
                                <Link to={`/dashboard/prescription/${record.prescription?.[0]?.id}`}>
                                    <Button type="primary" size="small">Prescription</Button>
                                </Link>
                            )}
                            {record.status === 'pending' && (
                                <>
                                    <Button
                                        type="primary"
                                        icon={<FaCheck />}
                                        size="small"
                                        onClick={() => handleStatusUpdate(record.id, 'scheduled')}
                                    >
                                        Accept
                                    </Button>
                                    <Button
                                        danger
                                        icon={<FaTimes />}
                                        size="small"
                                        onClick={() => handleStatusUpdate(record.id, 'cancel')}
                                    >
                                        Cancel
                                    </Button>
                                </>
                            )}
                        </>
                    )}

                    {role === 'patient' && record.paymentStatus === 'paid' && (
                         <Link to={`/booking/invoice/${record.id}`}>
                            <Button size="small">Invoice</Button>
                         </Link>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <DashboardLayout>
            <div className="row mb-3">
                <div className="col-md-3 col-sm-6 mb-3">
                    <Card className="stat-mini-card">
                        <div className="stat-value">{stats.total}</div>
                        <div className="stat-label">Total Appointments</div>
                    </Card>
                </div>
                <div className="col-md-3 col-sm-6 mb-3">
                    <Card className="stat-mini-card stat-warning">
                        <div className="stat-value">{stats.pending}</div>
                        <div className="stat-label">Pending</div>
                    </Card>
                </div>
                <div className="col-md-3 col-sm-6 mb-3">
                    <Card className="stat-mini-card stat-info">
                        <div className="stat-value">{stats.today}</div>
                        <div className="stat-label">Today</div>
                    </Card>
                </div>
                <div className="col-md-3 col-sm-6 mb-3">
                    <Card className="stat-mini-card stat-success">
                        <div className="stat-value">{stats.completed}</div>
                        <div className="stat-label">Completed</div>
                    </Card>
                </div>
            </div>

            <div className="dashboard-card">
                <div className="dashboard-card-header">
                    <h3 className="dashboard-card-title">
                        {role === 'doctor' ? 'My Patient Appointments' : 'My Doctor Appointments'}
                    </h3>
                </div>

                <div className="table-toolbar mb-3">
                    <Input
                        placeholder={role === 'doctor' ? "Search by patient name..." : "Search by doctor name..."}
                        prefix={<FaSearch />}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ width: 300 }}
                        allowClear
                    />
                    <Select
                        placeholder="Filter by status"
                        value={statusFilter}
                        onChange={setStatusFilter}
                        style={{ width: 180 }}
                        allowClear
                        options={[
                            { label: 'All Status', value: null },
                            { label: 'Pending', value: 'pending' },
                            { label: 'Scheduled', value: 'scheduled' },
                            { label: 'Completed', value: 'Completed' },
                            { label: 'Cancelled', value: 'cancel' },
                        ]}
                    />
                    <RangePicker
                        value={dateRange}
                        onChange={setDateRange}
                        format="MMM DD, YYYY"
                        style={{ width: 280 }}
                    />
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredAppointments}
                    rowKey="id"
                    loading={isLoading}
                    pagination={{
                        current: page,
                        pageSize,
                        total: filteredAppointments.length,
                        showSizeChanger: true,
                        showTotal: (total) => `Total ${total} appointments`,
                        onChange: (p, ps) => {
                            setPage(p);
                            setPageSize(ps);
                        },
                    }}
                    scroll={{ x: 1000 }}
                />
            </div>
        </DashboardLayout>
    );
};

export default Appointments;
