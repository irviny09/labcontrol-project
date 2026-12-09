-- CreateTable
CREATE TABLE `usuarios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(120) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `rol` ENUM('ALUMNO', 'DOCENTE', 'ENCARGADO', 'ADMINISTRADOR') NOT NULL DEFAULT 'ALUMNO',
    `matricula` VARCHAR(30) NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `docenteId` INTEGER NULL,

    UNIQUE INDEX `usuarios_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `categorias` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(80) NOT NULL,
    `descripcion` VARCHAR(255) NULL,

    UNIQUE INDEX `categorias_nombre_key`(`nombre`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `recursos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `codigo` VARCHAR(40) NOT NULL,
    `nombre` VARCHAR(120) NOT NULL,
    `descripcion` VARCHAR(255) NULL,
    `numeroSerie` VARCHAR(80) NULL,
    `ubicacion` VARCHAR(120) NOT NULL,
    `notas` VARCHAR(255) NULL,
    `estado` ENUM('DISPONIBLE', 'PRESTADO', 'DANADO', 'MANTENIMIENTO', 'BAJA') NOT NULL DEFAULT 'DISPONIBLE',
    `categoriaId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `recursos_codigo_key`(`codigo`),
    INDEX `recursos_estado_idx`(`estado`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `prestamos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `estado` ENUM('PENDIENTE', 'AUTORIZADO', 'RECHAZADO', 'CANCELADO', 'ENTREGADO', 'DEVUELTO') NOT NULL DEFAULT 'PENDIENTE',
    `motivo` VARCHAR(255) NULL,
    `fechaSolicitud` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `fechaDevolucionEstimada` DATETIME(3) NOT NULL,
    `fechaAutorizacion` DATETIME(3) NULL,
    `fechaEntrega` DATETIME(3) NULL,
    `fechaDevolucion` DATETIME(3) NULL,
    `motivoRechazo` VARCHAR(255) NULL,
    `notaEntrega` VARCHAR(255) NULL,
    `notaCondicion` VARCHAR(255) NULL,
    `solicitanteId` INTEGER NOT NULL,
    `autorizadorId` INTEGER NULL,
    `encargadoEntregaId` INTEGER NULL,
    `encargadoRecepcionId` INTEGER NULL,

    INDEX `prestamos_estado_idx`(`estado`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `prestamo_recursos` (
    `prestamoId` INTEGER NOT NULL,
    `recursoId` INTEGER NOT NULL,

    PRIMARY KEY (`prestamoId`, `recursoId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `auditoria` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `usuarioId` INTEGER NULL,
    `accion` VARCHAR(60) NOT NULL,
    `entidad` VARCHAR(40) NOT NULL,
    `entidadId` INTEGER NULL,
    `detalle` TEXT NULL,
    `fecha` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `auditoria_fecha_idx`(`fecha`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_docenteId_fkey` FOREIGN KEY (`docenteId`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recursos` ADD CONSTRAINT `recursos_categoriaId_fkey` FOREIGN KEY (`categoriaId`) REFERENCES `categorias`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `prestamos` ADD CONSTRAINT `prestamos_solicitanteId_fkey` FOREIGN KEY (`solicitanteId`) REFERENCES `usuarios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `prestamos` ADD CONSTRAINT `prestamos_autorizadorId_fkey` FOREIGN KEY (`autorizadorId`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `prestamos` ADD CONSTRAINT `prestamos_encargadoEntregaId_fkey` FOREIGN KEY (`encargadoEntregaId`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `prestamos` ADD CONSTRAINT `prestamos_encargadoRecepcionId_fkey` FOREIGN KEY (`encargadoRecepcionId`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `prestamo_recursos` ADD CONSTRAINT `prestamo_recursos_prestamoId_fkey` FOREIGN KEY (`prestamoId`) REFERENCES `prestamos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `prestamo_recursos` ADD CONSTRAINT `prestamo_recursos_recursoId_fkey` FOREIGN KEY (`recursoId`) REFERENCES `recursos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `auditoria` ADD CONSTRAINT `auditoria_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
