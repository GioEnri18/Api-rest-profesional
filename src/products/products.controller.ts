import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductsDto } from './dto/search-products.dto';

@Controller('productos')
export class ProductsController {
    constructor(private readonly service: ProductsService) { }

    // CREATE
    @Post()
    create(@Body() dto: CreateProductDto) {
        return this.service.create(dto);
    }

    // READ ONE
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.service.findOne(id);
    }

    // UPDATE
    @Put(':id')
    update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
        return this.service.update(id, dto);
    }

    // DELETE
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.service.remove(id);
    }

    // SEARCH con filtros y paginación
    @Post('search')
    search(@Body() dto: SearchProductsDto) {
        return this.service.search(dto);
    }
}
