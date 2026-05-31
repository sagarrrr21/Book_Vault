import { ECondition as Condition } from '../enum/condition';
import { EGenre as Genre } from '../enum/genre';
import { EStatus as Status } from '../enum/status';
import { IReview } from './review';

export interface IRecord {
  id: string;
  title: string;
  artist: string;
  genre: Genre;
  releaseYear: Date;
  condition: Condition;
  status: Status;
  contributors: string;
  collectorNotes?: string[];
  referenceLinks?: string[];
  tags?: string[];
  imgSrc: string;
  summary: string;
  reviews: IReview[];
  price: string;
  bookmark: boolean;
}

export interface IFirstForm {
  title: string;
  artist: string;
  imgSrc: string;
  price: string;
}

export interface ISecondForm {
  genre: Genre;
  releaseYear: Date;
  condition: Condition;
  contributors: string;
}
export interface IThirdForm {
  summary: string;
}
export interface ISaveRecord {
  firstForm: IFirstForm;
  secondForm: ISecondForm;
  thirdForm: IThirdForm;
}
