import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ValidationPipe,
} from '@nestjs/common';
import { TickersService } from './tickers.service';
import { CreateTickerDto } from './dto/create-ticker.dto';
// import { UpdateTickerDto } from './dto/update-ticker.dto';

@Controller('tickers') // Rota base: /tickers
export class TickersController {
  constructor(private readonly tickersService: TickersService) {}

  @Post()
  create(@Body() createTickerDto: CreateTickerDto) {
    return this.tickersService.create(createTickerDto);
  }

  @Get()
  findAll() {
    return this.tickersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tickersService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTickerDto: Partial<CreateTickerDto>,
  ) {
    return this.tickersService.update(id, updateTickerDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tickersService.remove(id);
  }
}
