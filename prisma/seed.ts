import "dotenv/config";
import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products: Prisma.ProductCreateManyInput[] = [
    {
        name: "Camiseta Syntax Essential",
        slug: "camiseta-syntax-essential",
        description: "Camiseta básica em algodão para o dia a dia.",
        price: new Prisma.Decimal("79.90"),
        colors: ["Preto", "Branco"],
        stock: 30,
    },
    {
        name: "Camiseta Oversized Dev",
        slug: "camiseta-oversized-dev",
        description: "Camiseta oversized com caimento amplo.",
        price: new Prisma.Decimal("99.90"),
        colors: ["Preto", "Areia"],
        stock: 24,
    },
    {
        name: "Moletom Syntax Code",
        slug: "moletom-syntax-code",
        description: "Moletom confortável para os dias mais frios.",
        price: new Prisma.Decimal("189.90"),
        colors: ["Preto", "Cinza"],
        stock: 18,
    },
    {
        name: "Jaqueta Dev Windbreaker",
        slug: "jaqueta-dev-windbreaker",
        description: "Jaqueta leve com proteção contra vento.",
        price: new Prisma.Decimal("229.90"),
        colors: ["Preto", "Verde"],
        stock: 12,
    },
    {
        name: "Calça Cargo Utility",
        slug: "calca-cargo-utility",
        description: "Calça cargo com bolsos funcionais e corte moderno.",
        price: new Prisma.Decimal("179.90"),
        colors: ["Preto", "Caqui"],
        stock: 16,
    },
    {
        name: "Bermuda Tech Comfort",
        slug: "bermuda-tech-comfort",
        description: "Bermuda versátil em tecido leve e resistente.",
        price: new Prisma.Decimal("119.90"),
        colors: ["Preto", "Azul-marinho"],
        stock: 20,
    },
    {
        name: "Boné Syntax Minimal",
        slug: "bone-syntax-minimal",
        description: "Boné de aba curva com design minimalista.",
        price: new Prisma.Decimal("69.90"),
        colors: ["Preto", "Branco"],
        stock: 22,
    },
    {
        name: "Camiseta Pixel Art",
        slug: "camiseta-pixel-art",
        description: "Camiseta estampada inspirada na cultura digital.",
        price: new Prisma.Decimal("89.90"),
        colors: ["Branco", "Azul"],
        stock: 15,
    },
    {
        name: "Moletom Zip Runtime",
        slug: "moletom-zip-runtime",
        description: "Moletom com zíper frontal e capuz ajustável.",
        price: new Prisma.Decimal("219.90"),
        colors: ["Cinza", "Preto"],
        stock: 10,
    },
    {
        name: "Calça Jogger Everyday",
        slug: "calca-jogger-everyday",
        description: "Calça jogger confortável para uso diário.",
        price: new Prisma.Decimal("159.90"),
        colors: ["Preto", "Cinza"],
        stock: 14,
    },
];

try {
    for (const product of products) {
        const images = [
            `https://placehold.co/600x400?text=${product.slug}+1`,
            `https://placehold.co/600x400?text=${product.slug}+2`,
        ];
        const sizes = product.slug.startsWith("bone")
            ? []
            : product.slug.startsWith("calca")
              ? ["38", "40", "42", "44"]
              : ["S", "M", "L"];

        await prisma.product.upsert({
            where: { slug: product.slug },
            update: { images, sizes },
            create: { ...product, images, sizes },
        });
    }

    console.log(`${products.length} produtos criados ou atualizados.`);
} finally {
    await prisma.$disconnect();
}
