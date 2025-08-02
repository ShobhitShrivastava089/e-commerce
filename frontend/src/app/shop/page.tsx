'use client';

import { api } from '@/api/api';
import Navigation from '@/components/Navigation';
import endpoints from '@/constants/endpoints';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import { IoMdAdd } from "react-icons/io";


type productType = {
  id: string;
  name: string;
  price: number;
  productImage: string;
  description: string;
};

export default function Shop() {
  const [products, setProducts] = useState<productType[] | []>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api(endpoints?.products?.getAll, {}, 'get');
        if (res?.status === 200) {
          setProducts(res.data.data?.products);
        } else {
          toast.error('Failed to fetch products');
        }
      } catch (error) {
        console.error('Failed to fetch products:', error);
      }
    };

    fetchProducts();
  }, []);

  const addToCart = (productId: string) => {
    toast.success(`Product ${productId} added to cart!`);
  };

  return (
    <div>
      <Navigation
        title={'Shop'}
        description=''
        tagline={''}
        description2=''
      />

      <div className='untree_co-section'>
        <div className='container'>
          <div className='row mb-5'>
            <div className='col-lg-5'>
              <h2 className='section-title'>Our Products</h2>
            </div>
          </div>

          <div className='row'>
            {products &&
              products.map((product) => (
                <div
                  key={product.id}
                  className='col-12 col-sm-6 col-md-6 mb-4 mb-lg-0'
                >
                  <div className='product-item'>
                    <Image
                      src={product.productImage}
                      alt={product.name}
                      width={300}
                      height={200}
                      className='img-fluid product-thumbnail'
                    />
                    <h3 className='product-title'>{product.name}</h3>
                    <strong className='product-price'>${product.price}</strong>
                    <span
                      className='icon-cross'
                      onClick={() => addToCart(product.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <IoMdAdd size={20} color='green' />
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
