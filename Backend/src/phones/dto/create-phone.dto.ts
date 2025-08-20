import { IsString, IsNumber, IsArray, IsBoolean, IsOptional, IsObject } from 'class-validator';

export class CreatePhoneDto {
    @IsString(
        {
            message: 'Le nom du téléphone est obligatoire'
        }
    )
    name: string;

    @IsString(
        {
            message: 'La marque du téléphone est obligatoire'
        }
    )
    brand: string;

    @IsString(
        {
            message: 'La catégorie du téléphone est obligatoire'
        }

    )
    categoryId: string;

    @IsNumber(
        {},
        {
            message: 'Le prix du téléphone est obligatoire'
        }

    )
    price: number;

    @IsOptional(
        {
            message: 'Le prix original du téléphone est obligatoire'
        }

    )
    @IsNumber(
        {},
        {
            message: 'Le prix original du téléphone doit être un nombre'
        }

    )
    originalPrice?: number;

    @IsString(
        {
            message: 'La description du téléphone est obligatoire'
        }

    )
    description: string;

    @IsObject(
        {
            message: 'Les spécifications du téléphone sont obligatoires'
        }

    )
    specifications: {
        screen: string;
        storage: string;
        ram: string;
        camera: string;
        battery: string;
        os: string;
    };

    @IsArray(
        {
            message: 'Les caractéristiques du téléphone sont obligatoires'
        }

    )
    @IsString({ each: true })
    features: string[];

    @IsArray(
        {
            message: 'Les couleurs du téléphone sont obligatoires'
        }

    )
    colors: {
        name: string;
        code: string;
        stockQuantity: number;
    }[];

    @IsNumber(
        {},
        {
            message: 'La quantité en stock du téléphone est obligatoire'
        }

    )
    stockQuantity: number;

    @IsOptional(
        {
            message: 'La note du téléphone est obligatoire'
        }

    )
    @IsNumber(
        {},
        {
            message: 'La note du téléphone doit être un nombre'
        }

    )
    rating?: number;

    @IsOptional(
        {
            message: 'Le nombre de reviews du téléphone est obligatoire'
        }

    )
    @IsNumber(
        {},
        {
            message: 'Le nombre de reviews du téléphone doit être un nombre'
        }

    )
    reviews?: number;

    @IsOptional(
        {
            message: 'Le téléphone est en feature est obligatoire'
        }

    )
    @IsBoolean(
        {
            message: 'Le téléphone est en feature doit être un booléen'
        }
    )
    isFeatured?: boolean;
}
