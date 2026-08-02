insert into companies(id,name,slug,primary_color,whatsapp,city,status,public_headline,public_description) values
('00000000-0000-0000-0000-000000000001','Prime Auto Estética','prime-auto','#16A34A','47999990000','Jaraguá do Sul – SC','active','Descubra quais serviços seu carro pode precisar','Envie fotos do veículo e receba uma avaliação inicial pelo WhatsApp')
on conflict(id) do update set name=excluded.name,slug=excluded.slug,primary_color=excluded.primary_color,whatsapp=excluded.whatsapp,city=excluded.city,status=excluded.status;

insert into services(id,company_id,name,price_min,price_max,display_order) values
('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001','Lavagem detalhada',120,200,1),
('10000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','Higienização interna',180,350,2),
('10000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000001','Polimento técnico',300,600,3),
('10000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-000000000001','Vitrificação',600,1200,4),
('10000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000001','Revitalização de faróis',100,220,5),
('10000000-0000-0000-0000-000000000006','00000000-0000-0000-0000-000000000001','Remoção de riscos leves',150,400,6),
('10000000-0000-0000-0000-000000000007','00000000-0000-0000-0000-000000000001','Pintura de para-choque',350,700,7),
('10000000-0000-0000-0000-000000000008','00000000-0000-0000-0000-000000000001','Martelinho de ouro',200,800,8)
on conflict(company_id,name) do update set price_min=excluded.price_min,price_max=excluded.price_max,display_order=excluded.display_order;
