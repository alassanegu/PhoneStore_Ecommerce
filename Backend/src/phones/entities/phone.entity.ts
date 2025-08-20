import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Category } from '../../categories/entities/category.entity';
import { CartItem } from '../../cart/entities/cart-item.entity';
import { OrderItem } from '../../orders/entities/order-item.entity';

@Entity('phones')
export class Phone {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  brand: string;

  @Column()
  categoryId: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  originalPrice?: number;

  @Column({ nullable: true })
  image: string;

  @Column('json')
  images: string[];

  @Column('text')
  description: string;

  @Column('json')
  specifications: {
    screen: string;
    storage: string;
    ram: string;
    camera: string;
    battery: string;
    os: string;
  };

  @Column('json')
  features: string[];

  @Column('json')
  colors: {
    name: string;
    code: string;
    stockQuantity: number;
  }[];

  @Column('int')
  stockQuantity: number;

  @Column('decimal', { precision: 2, scale: 1, nullable: true })
  rating?: number;

  @Column('int', { nullable: true })
  reviews?: number;

  @Column('boolean', { default: false })
  isFeatured: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => Category, category => category.phones)
  @JoinColumn({ name: 'categoryId' })
  categoryEntity: Category;

  @OneToMany(() => CartItem, cartItem => cartItem.phone)
  cartItems: CartItem[];

  @OneToMany(() => OrderItem, orderItem => orderItem.phone)
  orderItems: OrderItem[];
}
