import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Phone } from '../../phones/entities/phone.entity';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  image?: string;

  @Column('text', { nullable: true })
  description?: string;

  @Column('int', { default: 0 })
  productCount: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @OneToMany(() => Phone, phone => phone.categoryEntity)
  phones: Phone[];
}