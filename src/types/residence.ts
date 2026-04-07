export interface Residence {

    id: number;
    streetAddress: string;
    flatNumber?: string;
    city: string;
    postalCode: string;
    country: string;
    residenceType: string;
    primary: boolean;
    active: boolean;
    fullAddress: string;

}