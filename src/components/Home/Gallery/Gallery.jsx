import React from 'react';
import './index.css';
import { Image, Grid } from 'antd';
import gallery1 from '../../../images/gallery/gallery-1.png';
import gallery2 from '../../../images/gallery/gallery-2.png';
import gallery3 from '../../../images/gallery/gallery-3.png';
import gallery4 from '../../../images/gallery/gallery-4.png';
import gallery5 from '../../../images/gallery/gallery-5.png';
import gallery6 from '../../../images/gallery/gallery-6.png';

const { useBreakpoint } = Grid;

const Gallery = () => {
	const screens = useBreakpoint();
	
	const images = [
		gallery1, gallery2, gallery3, gallery4, gallery5, gallery6
	];
	
	const renderImages = () => (
		<Grid.Row gutter={16} className="mb-4">
			{images.map((img, index) => (
				<Grid.Col 
					xs={12} sm={8} md={6} 
					style={{ marginBottom: '16px' }}
					key={index}
				>
					<div 
						className="gallery-item-wrap"
						style={{
							overflow: 'hidden',
							borderRadius: screens.xs ? '8px' : '12px',
							cursor: 'pointer',
							transition: 'transform 0.3s ease',
							boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
						}}
					>
						<Image 
							src={img}
							alt={`MediConnect Gallery ${index + 1}`}
							preview={{
								onVisibleChange: (visible) => {
									console.log('Image visible:', visible);
								}
							}}
							style={{
								width: '100%',
								height: screens.xs ? '140px' : screens.sm ? '180px' : '220px',
								objectFit: 'cover',
								display: 'block',
								transition: 'transform 0.3s ease',
								'&:hover': { transform: 'scale(1.05)' }
							}}
						/>
					</div>
				</Grid.Col>
			))}
		</Grid.Row>
	);

	return (
		<section className="gallery-section" id="gallery">
			<div className="container" style={{ maxWidth: screens.xl ? '1200px' : '100%' }}>
				<div className="row justify-content-between align-items-center mb-4">
					<div className="col-lg-7 col-md-12">
						<div className="section-header-left">
							<h2 className="section-title">
								Our <span className="text-gradient">Gallery</span>
							</h2>
							<p className="section-lead">
								Step into our welcoming facility. A glimpse into our world-class infrastructure and caring environment.
							</p>
						</div>
					</div>
				</div>
				{renderImages()}
			</div>
		</section>
	);
};

export default Gallery;
