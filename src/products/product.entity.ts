import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('products')
export class Product {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 150 })
    nombre: string;

    @Column({ type: 'text', nullable: true })
    descripcion?: string;

    @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
    precio: string; // se guarda como string en TypeORM con decimal

    @Column({ type: 'int', default: 0 })
    stock: number;

    @Index({ unique: true })
    @Column({ type: 'varchar', length: 60 })
    sku: string;
}
