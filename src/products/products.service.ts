import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductsDto } from './dto/search-products.dto';

@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private readonly repo: Repository<Product>,
    ) { }

    // CREATE: SKU único
    async create(dto: CreateProductDto): Promise<Product> {
        const skuExists = await this.repo.exists({ where: { sku: dto.sku } });
        if (skuExists) {
            throw new ConflictException(`Ya existe un producto con SKU '${dto.sku}'.`);
        }

        const entity = this.repo.create({
            ...dto,
            precio: dto.precio.toFixed(2), // decimal como string
        });
        return this.repo.save(entity);
    }

    // READ: obtener uno
    async findOne(id: string): Promise<Product> {
        const product = await this.repo.findOne({ where: { id } });
        if (!product) throw new NotFoundException('Producto no encontrado');
        return product;
    }

    // UPDATE: validar stock no negativo + SKU único
    async update(id: string, dto: UpdateProductDto): Promise<Product> {
        const product = await this.findOne(id);

        if (dto.stock !== undefined && dto.stock < 0) {
            throw new BadRequestException('El stock no puede ser negativo.');
        }

        if (dto.sku && dto.sku !== product.sku) {
            const skuExists = await this.repo.exists({ where: { sku: dto.sku } });
            if (skuExists) {
                throw new ConflictException(`Ya existe un producto con SKU '${dto.sku}'.`);
            }
        }

        const merged = this.repo.merge(product, {
            ...dto,
            precio: dto.precio !== undefined ? dto.precio.toFixed(2) : product.precio,
        });

        return this.repo.save(merged);
    }

    // DELETE: no permitir si stock > 0
    async remove(id: string): Promise<void> {
        const product = await this.findOne(id);
        if (product.stock > 0) {
            throw new BadRequestException('No se puede eliminar un producto con stock mayor a cero.');
        }
        await this.repo.remove(product);
    }

    // SEARCH: filtros + paginación + orden
    async search(dto: SearchProductsDto) {
        const page = dto.page ?? 1;
        const limit = dto.limit ?? 10;
        const sortBy = dto.sortBy ?? 'nombre';
        const order = (dto.order ?? 'ASC').toUpperCase() as 'ASC' | 'DESC';

        const qb = this.repo.createQueryBuilder('p');

        // Filtros dinámicos
        if (dto.filters) {
            const { id, nombre, descripcion, sku } = dto.filters;
            if (id) qb.andWhere('p.id = :id', { id });
            if (sku) qb.andWhere('p.sku = :sku', { sku });
            if (nombre) qb.andWhere('LOWER(p.nombre) LIKE :nombre', { nombre: `%${nombre.toLowerCase()}%` });
            if (descripcion) qb.andWhere('LOWER(p.descripcion) LIKE :descripcion', { descripcion: `%${descripcion.toLowerCase()}%` });
        }

        // Orden
        const allowedSort = ['nombre', 'precio', 'stock', 'sku', 'id'];
        const sortColumn = allowedSort.includes(sortBy) ? sortBy : 'nombre';
        qb.orderBy(`p.${sortColumn}`, order);

        // Paginación
        qb.take(limit).skip((page - 1) * limit);

        const [items, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit) || 1;

        return {
            data: items,
            currentPage: page,
            totalPages,
            totalItems: total,
        };
    }
}
