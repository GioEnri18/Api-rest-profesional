import { IsIn, IsInt, IsObject, IsOptional, IsPositive, IsString, Min } from 'class-validator';

export class SearchProductsDto {
    @IsOptional()
    @IsInt()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @IsInt()
    @IsPositive()
    limit?: number = 10;

    @IsOptional()
    @IsString()
    sortBy?: string = 'nombre';

    @IsOptional()
    @IsIn(['ASC', 'DESC'])
    order?: 'ASC' | 'DESC' = 'ASC';

    @IsOptional()
    @IsObject()
    filters?: {
        id?: string;
        nombre?: string;
        descripcion?: string;
        sku?: string;
    };
}
